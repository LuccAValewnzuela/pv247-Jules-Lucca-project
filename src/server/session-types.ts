import 'server-only';
import { asc, eq } from 'drizzle-orm';
import { connection } from 'next/server';

import { db } from '@/db/client';
import { sessionTypes } from '@/db/schema';

export const getSessionTypes = async () => {
	return db.select().from(sessionTypes);
};

export const getPricingSessionTypes = async () => {
	await connection();

	return db
		.select({
			id: sessionTypes.id,
			name: sessionTypes.name,
			description: sessionTypes.description,
			durationMinutes: sessionTypes.durationMinutes,
			priceCents: sessionTypes.priceCents
		})
		.from(sessionTypes)
		.where(eq(sessionTypes.isActive, true))
		.orderBy(asc(sessionTypes.priceCents));
};

export type PricingSessionType = Awaited<
	ReturnType<typeof getPricingSessionTypes>
>[number];

export const getSessionTypeById = async (id: string) => {
	return db.query.sessionTypes.findFirst({
		where: eq(sessionTypes.id, id)
	});
};
