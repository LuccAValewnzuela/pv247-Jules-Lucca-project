'use server';

import { and, eq, gt, gte, lt, lte, ne, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { assertTherapist, assertUser, isTherapist } from '@/auth/session';
import { db } from '@/db/client';
import {
	availabilityBlocks,
	bookings,
	Client,
	clients,
	sessionTypes
} from '@/db/schema';
import { parsePragueDateTimeLocal } from '@/lib/availability';
import {
	bookingIdSchema,
	canCancel,
	canComplete,
	cancelBookingSchema,
	createBookingSchema,
	createTherapistBookingSchema,
	createVideoCallUrl,
	rescheduleBookingSchema,
	toPragueDateKey,
	toSlotOptions,
	type BookingActionState,
	type BookingFieldErrors,
	type SlotOption
} from '@/lib/bookings';
import {
	buildBookingEmail,
	buildCancellationEmail,
	buildRescheduleEmail
} from '@/lib/email';
import { getBookableSlots } from '@/server/bookings';
import { sendEmail } from '@/server/email-actions';

const bookPath = '/book';
const myBookingsPath = '/my-bookings';
const dashboardBookingsPath = '/dashboard/bookings';
const therapistEmail =
	process.env.THERAPIST_EMAIL ?? process.env.SEED_THERAPIST_EMAIL;
const fromEmail = process.env.BOOKING_FROM_EMAIL ?? process.env.GMAIL_USER;

type BookingTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

type ValidateSlotOptions = {
	sessionTypeId: string;
	startsAt: Date;
	excludeBookingId?: string;
};

const revalidateBookingPaths = () => {
	revalidatePath(bookPath);
	revalidatePath(myBookingsPath);
	revalidatePath(dashboardBookingsPath);
};

const monthPath = (base: string, date: Date) =>
	`${base}?month=${toPragueDateKey(date).slice(0, 7)}`;

const optionalFormText = (value: unknown) => {
	if (typeof value !== 'string') return undefined;
	const text = value.trim();
	return text.length > 0 ? text : undefined;
};

const validateSlot = async (
	tx: BookingTransaction,
	{ sessionTypeId, startsAt, excludeBookingId }: ValidateSlotOptions
) => {
	const sessionTypeRows = await tx
		.select()
		.from(sessionTypes)
		.where(
			and(eq(sessionTypes.id, sessionTypeId), eq(sessionTypes.isActive, true))
		)
		.limit(1);
	const sessionType = sessionTypeRows[0];

	if (!sessionType) {
		return {
			success: false as const,
			message: 'This session type is not available.'
		};
	}

	const endsAt = new Date(
		startsAt.getTime() + sessionType.durationMinutes * 60_000
	);

	if (startsAt <= new Date()) {
		return {
			success: false as const,
			message: 'The selected time has passed.'
		};
	}

	const blockRows = await tx
		.select({ id: availabilityBlocks.id })
		.from(availabilityBlocks)
		.where(
			and(
				lte(availabilityBlocks.startsAt, startsAt),
				gte(availabilityBlocks.endsAt, endsAt)
			)
		)
		.limit(2);

	if (blockRows.length !== 1) {
		return {
			success: false as const,
			message: 'The selected time is not available.'
		};
	}

	const overlapping = await tx
		.select({ id: bookings.id })
		.from(bookings)
		.where(
			and(
				ne(bookings.status, 'cancelled'),
				lt(bookings.startsAt, endsAt),
				gt(bookings.endsAt, startsAt),
				excludeBookingId ? ne(bookings.id, excludeBookingId) : undefined
			)
		)
		.limit(1);

	if (overlapping.length > 0) {
		return { success: false as const, message: 'This slot is already booked.' };
	}

	return {
		success: true as const,
		availabilityBlockId: blockRows[0].id,
		endsAt,
		priceCents: sessionType.priceCents,
		sessionTypeName: sessionType.name
	};
};

export const getSlotsForSessionType = async (
	sessionTypeId: string,
	excludeBookingId?: string
): Promise<{ slots: SlotOption[] }> => {
	const session = await assertUser();

	const parsedId =
		createBookingSchema.shape.sessionTypeId.safeParse(sessionTypeId);
	if (!parsedId.success) return { slots: [] };

	const parsedExcludeBookingId = excludeBookingId
		? bookingIdSchema.safeParse(excludeBookingId)
		: null;

	if (
		excludeBookingId &&
		(!parsedExcludeBookingId?.success || !isTherapist(session))
	) {
		return { slots: [] };
	}

	const result = await getBookableSlots(parsedId.data, {
		excludeBookingId: parsedExcludeBookingId?.success
			? parsedExcludeBookingId.data
			: undefined
	});
	return { slots: toSlotOptions(result?.slots ?? []) };
};

export const createBooking = async (
	_prevState: BookingActionState,
	formData: FormData
): Promise<BookingActionState> => {
	const session = await assertUser();
	if (isTherapist(session)) {
		return { message: 'Therapists cannot create client bookings.' };
	}

	const parsed = createBookingSchema.safeParse({
		sessionTypeId: formData.get('sessionTypeId'),
		format: formData.get('format'),
		startsAt: formData.get('startsAt'),
		notes: formData.get('notes')
	});

	if (!parsed.success) {
		return {
			errors: parsed.error.flatten().fieldErrors as BookingFieldErrors
		};
	}

	const startsAt = parsePragueDateTimeLocal(parsed.data.startsAt);
	if (!startsAt) {
		return { message: 'Enter a valid Prague date and time.' };
	}

	const videoCallUrl =
		parsed.data.format === 'online' ? createVideoCallUrl() : undefined;

	const result = await db.transaction(async tx => {
		const clientRows = await tx
			.select()
			.from(clients)
			.where(eq(clients.userId, session.user.id))
			.limit(1);
		const client = clientRows[0];

		if (!client) {
			return { message: 'Client profile not found.' };
		}

		const slot = await validateSlot(tx, {
			sessionTypeId: parsed.data.sessionTypeId,
			startsAt
		});
		if (!slot.success) return slot;

		const rows = await tx
			.insert(bookings)
			.values({
				clientId: client.id,
				sessionTypeId: parsed.data.sessionTypeId,
				availabilityBlockId: slot.availabilityBlockId,
				priceCents: slot.priceCents,
				format: parsed.data.format,
				startsAt,
				endsAt: slot.endsAt,
				status: 'pending',
				videoCallUrl,
				notes: parsed.data.notes || null
			})
			.returning();

		return {
			success: true as const,
			client: { name: client.name, email: client.email },
			booking: {
				startsAt: rows[0].startsAt,
				endsAt: rows[0].endsAt,
				sessionType: slot.sessionTypeName,
				format: rows[0].format,
				notes: rows[0].notes,
				videoCallUrl: rows[0].videoCallUrl
			}
		};
	});

	if (!result.success) return result;

	if (therapistEmail && fromEmail) {
		const emailBody = buildBookingEmail({
			toTherapist: true,
			client: result.client,
			booking: result.booking
		});

		await sendEmail({
			from: fromEmail,
			to: therapistEmail,
			subject: 'New booking request',
			body: emailBody
		});
	}

	revalidateBookingPaths();
	redirect(monthPath(myBookingsPath, result.booking.startsAt));
};

export const createTherapistBooking = async (
	_prevState: BookingActionState,
	formData: FormData
): Promise<BookingActionState> => {
	await assertTherapist();

	const rawClientId = formData.get('clientId');
	const parsed = createTherapistBookingSchema.safeParse({
		sessionTypeId: formData.get('sessionTypeId'),
		format: formData.get('format'),
		startsAt: formData.get('startsAt'),
		notes: formData.get('notes'),
		clientId:
			rawClientId && rawClientId !== 'new' ? String(rawClientId) : undefined,
		clientName: optionalFormText(formData.get('clientName')),
		clientEmail: optionalFormText(formData.get('clientEmail')),
		clientPhone: optionalFormText(formData.get('clientPhone'))
	});

	if (!parsed.success) {
		return {
			errors: parsed.error.flatten().fieldErrors as BookingFieldErrors
		};
	}

	const startsAt = parsePragueDateTimeLocal(parsed.data.startsAt);
	if (!startsAt) {
		return { message: 'Enter a valid Prague date and time.' };
	}

	const videoCallUrl =
		parsed.data.format === 'online' ? createVideoCallUrl() : undefined;

	const result = await db.transaction(async tx => {
		let clientData: Client;

		if (parsed.data.clientId) {
			const rows = await tx
				.select()
				.from(clients)
				.where(eq(clients.id, parsed.data.clientId))
				.limit(1);
			const client = rows[0];

			if (!client) {
				return { message: 'Client not found.' };
			}

			clientData = client;
		} else {
			const clientName = parsed.data.clientName ?? '';
			const clientEmail = parsed.data.clientEmail ?? '';
			const existingRows = await tx
				.select()
				.from(clients)
				.where(eq(sql`lower(${clients.email})`, clientEmail.toLowerCase()))
				.limit(1);
			const existing = existingRows[0];

			if (existing) {
				clientData = existing;
			} else {
				const inserted = await tx
					.insert(clients)
					.values({
						name: clientName,
						email: clientEmail,
						phone: parsed.data.clientPhone ?? null
					})
					.returning();
				clientData = inserted[0];
			}
		}

		const slot = await validateSlot(tx, {
			sessionTypeId: parsed.data.sessionTypeId,
			startsAt
		});
		if (!slot.success) return slot;

		const rows = await tx
			.insert(bookings)
			.values({
				clientId: clientData.id,
				sessionTypeId: parsed.data.sessionTypeId,
				availabilityBlockId: slot.availabilityBlockId,
				priceCents: slot.priceCents,
				format: parsed.data.format,
				startsAt,
				videoCallUrl,
				endsAt: slot.endsAt,
				status: 'confirmed',
				notes: parsed.data.notes || null
			})
			.returning();

		return {
			success: true,
			client: {
				name: clientData.name,
				email: clientData.email
			},
			booking: {
				startsAt: rows[0].startsAt,
				endsAt: rows[0].endsAt,
				sessionType: slot.sessionTypeName,
				format: rows[0].format,
				notes: rows[0].notes,
				videoCallUrl: rows[0].videoCallUrl
			}
		};
	});

	if (!result.success) return result;

	if (fromEmail) {
		const emailBody = buildBookingEmail({
			toTherapist: false,
			client: result.client,
			booking: result.booking
		});

		await sendEmail({
			from: fromEmail,
			to: result.client.email,
			subject: 'New booking created',
			body: emailBody
		});
	}

	revalidateBookingPaths();
	redirect(monthPath(dashboardBookingsPath, result.booking.startsAt));
};

export const confirmBooking = async (
	_prevState: BookingActionState,
	formData: FormData
): Promise<BookingActionState> => {
	await assertTherapist();

	const parsed = bookingIdSchema.safeParse(formData.get('bookingId'));
	if (!parsed.success) {
		return { message: 'Invalid booking.' };
	}

	const result = await db.transaction(async tx => {
		const bookingRows = await tx
			.select()
			.from(bookings)
			.where(eq(bookings.id, parsed.data))
			.limit(1);
		const booking = bookingRows[0];

		if (!booking) {
			return { message: 'Booking not found.' };
		}

		const clientRows = await tx
			.select()
			.from(clients)
			.where(eq(clients.id, booking.clientId))
			.limit(1);

		const client = clientRows[0];

		if (!client) {
			return { message: 'Client not found.' };
		}

		const sessionType = await tx
			.select({ name: sessionTypes.name })
			.from(sessionTypes)
			.where(eq(sessionTypes.id, booking.sessionTypeId))
			.limit(1);

		if (booking.status !== 'pending') {
			return { message: 'Only pending bookings can be confirmed.' };
		}

		await tx
			.update(bookings)
			.set({ status: 'confirmed' })
			.where(eq(bookings.id, booking.id));

		return {
			success: true,
			client: {
				name: client.name,
				email: client.email
			},
			booking: {
				startsAt: booking.startsAt,
				endsAt: booking.endsAt,
				sessionType: sessionType[0].name,
				format: booking.format,
				notes: booking.notes,
				videoCallUrl: booking.videoCallUrl
			}
		};
	});

	if (!result.success) return result;

	if (fromEmail) {
		const emailBody = buildBookingEmail({
			toTherapist: false,
			client: result.client,
			booking: result.booking
		});

		await sendEmail({
			from: fromEmail,
			to: result.client.email,
			subject: 'Booking confirmed',
			body: emailBody
		});
	}

	revalidateBookingPaths();
	redirect(monthPath(dashboardBookingsPath, result.booking.startsAt));
};

export const completeBooking = async (
	_prevState: BookingActionState,
	formData: FormData
): Promise<BookingActionState> => {
	await assertTherapist();

	const parsed = bookingIdSchema.safeParse(formData.get('bookingId'));
	if (!parsed.success) {
		return { message: 'Invalid booking.' };
	}

	const bookingRows = await db
		.select({ status: bookings.status, startsAt: bookings.startsAt })
		.from(bookings)
		.where(eq(bookings.id, parsed.data))
		.limit(1);
	const booking = bookingRows[0];

	if (!booking) {
		return { message: 'Booking not found.' };
	}

	if (!canComplete(booking.status, booking.startsAt)) {
		return {
			message: 'Only confirmed sessions that have started can be completed.'
		};
	}

	await db
		.update(bookings)
		.set({ status: 'completed' })
		.where(eq(bookings.id, parsed.data));

	revalidateBookingPaths();
	redirect(monthPath(dashboardBookingsPath, booking.startsAt));
};

export const rescheduleBooking = async (
	_prevState: BookingActionState,
	formData: FormData
): Promise<BookingActionState> => {
	await assertTherapist();

	const parsed = rescheduleBookingSchema.safeParse({
		bookingId: formData.get('bookingId'),
		startsAt: formData.get('startsAt'),
		reason: formData.get('reason')
	});

	if (!parsed.success) {
		return { message: 'Enter a valid date and time.' };
	}

	const startsAt = parsePragueDateTimeLocal(parsed.data.startsAt);
	if (!startsAt) {
		return { message: 'Enter a valid Prague date and time.' };
	}

	const result = await db.transaction(async tx => {
		const bookingRows = await tx
			.select()
			.from(bookings)
			.where(eq(bookings.id, parsed.data.bookingId))
			.limit(1);
		const booking = bookingRows[0];

		if (!booking) {
			return { message: 'Booking not found.' };
		}

		if (booking.status !== 'pending' && booking.status !== 'confirmed') {
			return { message: 'This booking can no longer be rescheduled.' };
		}

		const clientRows = await tx
			.select()
			.from(clients)
			.where(eq(clients.id, booking.clientId))
			.limit(1);
		const client = clientRows[0];

		if (!client) {
			return { message: 'Client not found.' };
		}

		const slot = await validateSlot(tx, {
			sessionTypeId: booking.sessionTypeId,
			startsAt,
			excludeBookingId: booking.id
		});
		if (!slot.success) return slot;

		await tx
			.update(bookings)
			.set({
				status: 'cancelled',
				cancelledBy: 'therapist',
				cancelledAt: new Date()
			})
			.where(eq(bookings.id, booking.id));

		const rows = await tx
			.insert(bookings)
			.values({
				clientId: booking.clientId,
				sessionTypeId: booking.sessionTypeId,
				availabilityBlockId: slot.availabilityBlockId,
				priceCents: booking.priceCents,
				format: booking.format,
				startsAt,
				endsAt: slot.endsAt,
				status: 'confirmed',
				videoCallUrl: booking.videoCallUrl,
				notes: booking.notes,
				rescheduledFromId: booking.id
			})
			.returning();

		return {
			success: true,
			client: {
				name: client.name,
				email: client.email
			},
			booking: {
				startsAt: rows[0].startsAt,
				endsAt: rows[0].endsAt,
				sessionType: slot.sessionTypeName,
				format: rows[0].format,
				notes: rows[0].notes,
				videoCallUrl: rows[0].videoCallUrl
			}
		};
	});

	if (!result.success) return result;

	if (fromEmail) {
		const emailBody = buildRescheduleEmail({
			toTherapist: false,
			client: result.client,
			booking: result.booking,
			reason: parsed.data.reason
		});

		await sendEmail({
			from: fromEmail,
			to: result.client.email,
			subject: 'Booking rescheduled',
			body: emailBody
		});
	}

	revalidateBookingPaths();
	redirect(monthPath(dashboardBookingsPath, result.booking.startsAt));
};

export const cancelBooking = async (
	_prevState: BookingActionState,
	formData: FormData
): Promise<BookingActionState> => {
	const session = await assertUser();
	const therapist = isTherapist(session);

	const parsed = cancelBookingSchema.safeParse({
		bookingId: formData.get('bookingId'),
		reason: formData.get('reason')
	});
	if (!parsed.success) {
		return { message: 'Invalid booking.' };
	}

	const result = await db.transaction(async tx => {
		const rows = await tx
			.select({ booking: bookings, client: clients })
			.from(bookings)
			.innerJoin(clients, eq(bookings.clientId, clients.id))
			.where(eq(bookings.id, parsed.data.bookingId))
			.limit(1);
		const row = rows[0];

		if (!row || (!therapist && row.client.userId !== session.user.id)) {
			return { message: 'Booking not found.' };
		}

		if (!canCancel(row.booking.status, row.booking.startsAt, therapist)) {
			return { message: 'This booking can no longer be cancelled.' };
		}

		const sessionType = await tx
			.select({ name: sessionTypes.name })
			.from(sessionTypes)
			.where(eq(sessionTypes.id, row.booking.sessionTypeId))
			.limit(1);

		await tx
			.update(bookings)
			.set({
				status: 'cancelled',
				cancelledBy: therapist ? 'therapist' : 'client',
				cancelledAt: new Date()
			})
			.where(eq(bookings.id, parsed.data.bookingId));

		return {
			success: true,
			client: {
				name: row.client.name,
				email: row.client.email
			},
			booking: {
				startsAt: row.booking.startsAt,
				endsAt: row.booking.endsAt,
				sessionType: sessionType[0].name,
				format: row.booking.format,
				notes: row.booking.notes,
				videoCallUrl: row.booking.videoCallUrl
			}
		};
	});

	if (!result.success) return result;

	if (fromEmail && therapistEmail) {
		const emailBody = buildCancellationEmail({
			toTherapist: !therapist,
			client: result.client,
			booking: result.booking,
			reason: parsed.data.reason
		});

		await sendEmail({
			from: fromEmail,
			to: therapist ? result.client.email : therapistEmail,
			subject: 'Booking cancelled',
			body: emailBody
		});
	}

	revalidateBookingPaths();
	redirect(
		monthPath(
			therapist ? dashboardBookingsPath : myBookingsPath,
			result.booking.startsAt
		)
	);
};
