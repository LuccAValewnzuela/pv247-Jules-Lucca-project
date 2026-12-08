import 'server-only';
import { and, asc, desc, eq, gte, inArray, lt, lte, ne, or } from 'drizzle-orm';

import { db } from '@/db/client';
import {
	availabilityBlocks,
	bookings,
	clients,
	sessionTypes
} from '@/db/schema';
import { generateSlots } from '@/lib/bookings';
import { pragueMonthBounds, type Month } from '@/lib/calendar';

export const getClientForUser = async (userId: string) => {
	const rows = await db
		.select()
		.from(clients)
		.where(eq(clients.userId, userId))
		.limit(1);

	return rows[0] ?? null;
};

export const getActiveSessionTypes = async () =>
	db
		.select()
		.from(sessionTypes)
		.where(eq(sessionTypes.isActive, true))
		.orderBy(asc(sessionTypes.name));

export const getBookableSlots = async (
	sessionTypeId: string,
	options?: { excludeBookingId?: string }
) => {
	const sessionTypeRows = await db
		.select()
		.from(sessionTypes)
		.where(
			and(eq(sessionTypes.id, sessionTypeId), eq(sessionTypes.isActive, true))
		)
		.limit(1);

	const sessionType = sessionTypeRows[0];
	if (!sessionType) return null;

	const now = new Date();

	const blocks = await db
		.select()
		.from(availabilityBlocks)
		.where(gte(availabilityBlocks.endsAt, now))
		.orderBy(asc(availabilityBlocks.startsAt));

	const taken = await db
		.select({ startsAt: bookings.startsAt, endsAt: bookings.endsAt })
		.from(bookings)
		.where(
			and(
				ne(bookings.status, 'cancelled'),
				gte(bookings.endsAt, now),
				options?.excludeBookingId
					? ne(bookings.id, options.excludeBookingId)
					: undefined
			)
		);

	const slots = blocks.flatMap(block =>
		generateSlots({
			availabilityBlockId: block.id,
			blockStart: block.startsAt,
			blockEnd: block.endsAt,
			durationMinutes: sessionType.durationMinutes,
			taken,
			now
		})
	);

	return { sessionType, slots };
};

export const getMyBookings = async (userId: string) => {
	const client = await getClientForUser(userId);
	if (!client) return null;

	const now = new Date();

	const [upcoming, past] = await Promise.all([
		db.query.bookings.findMany({
			where: and(
				eq(bookings.clientId, client.id),
				ne(bookings.status, 'cancelled'),
				gte(bookings.startsAt, now)
			),
			orderBy: [asc(bookings.startsAt)],
			with: { sessionType: true }
		}),
		db.query.bookings.findMany({
			where: and(
				eq(bookings.clientId, client.id),
				or(eq(bookings.status, 'cancelled'), lt(bookings.startsAt, now))
			),
			orderBy: [desc(bookings.startsAt)],
			with: { sessionType: true }
		})
	]);

	return { upcoming, past };
};

export const getBookingsForCalendar = async (options?: {
	month?: Month;
	userId?: string;
}) => {
	const [start, end] = options?.month
		? pragueMonthBounds(options.month)
		: [undefined, undefined];

	const client = options?.userId
		? await getClientForUser(options?.userId)
		: undefined;
	if (options?.userId && !client) return null;

	return db.query.bookings.findMany({
		where: and(
			client ? eq(bookings.clientId, client.id) : undefined,
			start ? gte(bookings.startsAt, start) : undefined,
			end ? lt(bookings.startsAt, end) : undefined,
			ne(bookings.status, 'cancelled')
		),
		orderBy: [asc(bookings.startsAt)],
		with: { sessionType: true, client: true }
	});
};

export const getDashboardBookings = async () => {
	const now = new Date();

	const [pendingCount, toCompleteCount, upcoming] = await Promise.all([
		db.$count(bookings, eq(bookings.status, 'pending')),
		db.$count(
			bookings,
			and(eq(bookings.status, 'confirmed'), lte(bookings.startsAt, now))
		),
		db.query.bookings.findMany({
			where: and(
				inArray(bookings.status, ['pending', 'confirmed']),
				gte(bookings.startsAt, now)
			),
			orderBy: [asc(bookings.startsAt)],
			limit: 5,
			with: { sessionType: true, client: true }
		})
	]);

	return { pendingCount, toCompleteCount, upcoming };
};

export type ActiveSessionType = Awaited<
	ReturnType<typeof getActiveSessionTypes>
>[number];

export type BookableSlots = NonNullable<
	Awaited<ReturnType<typeof getBookableSlots>>
>;

export type MyBooking = NonNullable<
	Awaited<ReturnType<typeof getMyBookings>>
>['upcoming'][number];

export type MonthBooking = NonNullable<
	Awaited<ReturnType<typeof getBookingsForCalendar>>
>[number];
