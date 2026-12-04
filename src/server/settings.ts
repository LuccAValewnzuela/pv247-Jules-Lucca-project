import { db } from '@/db/client';
import { Settings, settings } from '@/db/schema';

export const getBankSettings = async (): Promise<Settings | null> => {
	return (await db.select().from(settings).limit(1))[0] ?? null;
};

export type BankSettings = Awaited<ReturnType<typeof getBankSettings>>;
