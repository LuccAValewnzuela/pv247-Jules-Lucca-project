import 'server-only';
import { and, asc, count, desc, eq, isNull, sql } from 'drizzle-orm';

import { db } from '@/db/client';
import { bookings, clientNotes, clients } from '@/db/schema';

type NewAccount = { id: string; name: string; email: string };

export const getClients = async () =>
	db
		.select({ id: clients.id, name: clients.name, email: clients.email })
		.from(clients)
		.orderBy(asc(clients.name));

export const getClientsWithBookingCount = async () => {
	const rows = await db
		.select({
			id: clients.id,
			name: clients.name,
			email: clients.email,
			phone: clients.phone,
			userId: clients.userId,
			bookingCount: count(bookings.id)
		})
		.from(clients)
		.leftJoin(bookings, eq(bookings.clientId, clients.id))
		.groupBy(clients.id)
		.orderBy(asc(clients.name));

	return rows.map(({ userId, ...client }) => ({
		...client,
		hasAccount: userId !== null
	}));
};

export type ClientListItem = Awaited<
	ReturnType<typeof getClientsWithBookingCount>
>[number];

export const getClientDetail = async (id: string) =>
	db.query.clients.findFirst({
		where: eq(clients.id, id),
		columns: {
			id: true,
			name: true,
			email: true,
			phone: true,
			userId: true,
			createdAt: true
		},
		with: {
			bookings: {
				orderBy: [desc(bookings.startsAt)],
				with: { sessionType: true }
			},
			notes: {
				orderBy: [desc(clientNotes.noteDate), desc(clientNotes.createdAt)]
			}
		}
	});

export type ClientDetail = NonNullable<
	Awaited<ReturnType<typeof getClientDetail>>
>;

export const linkOrCreateClient = async ({ id, name, email }: NewAccount) => {
	const existing = await db.query.clients.findFirst({
		where: and(
			isNull(clients.userId),
			eq(sql`lower(${clients.email})`, email.toLowerCase())
		),
		columns: { id: true }
	});

	if (existing) {
		await db
			.update(clients)
			.set({ userId: id, name })
			.where(eq(clients.id, existing.id));
		return;
	}

	await db.insert(clients).values({ userId: id, name, email });
};
