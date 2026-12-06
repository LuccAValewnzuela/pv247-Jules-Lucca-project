import { cacheLife, cacheTag } from 'next/cache';

import { db } from '@/db/client';
import { Settings, settings } from '@/db/schema';
import { siteName } from '@/lib/site';

export const getBankSettings = async (): Promise<Settings | null> => {
	return (await db.select().from(settings).limit(1))[0] ?? null;
};

export const getBusinessName = async () => {
	'use cache';
	cacheLife('hours');
	cacheTag('settings');

	const rows = await db
		.select({ businessName: settings.businessName })
		.from(settings)
		.limit(1);

	return rows[0]?.businessName ?? siteName;
};

export type BankSettings = Awaited<ReturnType<typeof getBankSettings>>;
