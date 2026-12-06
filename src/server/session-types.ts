import 'server-only';
import { asc, eq } from 'drizzle-orm';
import { cacheLife, cacheTag } from 'next/cache';

import { db } from '@/db/client';
import { sessionTypes } from '@/db/schema';

export const getSessionTypes = async () => {
	return db.select().from(sessionTypes);
};

export const getPricingSessionTypes = async () => {
	'use cache';
	cacheLife('hours');
	cacheTag('session-types');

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
