'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath, updateTag } from 'next/cache';

import { assertTherapist } from '@/auth/session';
import { db } from '@/db/client';
import { settings } from '@/db/schema';
import {
	BankSettingsActionState,
	BankSettingsFieldError,
	bankSettingsFormSchema
} from '@/lib/settings';

export const createOrUpdateBankSettings = async (
	_prev: BankSettingsActionState,
	formData: FormData
): Promise<BankSettingsActionState> => {
	await assertTherapist();

	const parsed = bankSettingsFormSchema.safeParse(Object.fromEntries(formData));
	if (!parsed.success) {
		return {
			errors: parsed.error.flatten().fieldErrors as BankSettingsFieldError
		};
	}

	const result = await db.transaction(async tx => {
		const rows = await tx.select({ id: settings.id }).from(settings).limit(1);
		const settingsRow = rows[0];
		if (settingsRow) {
			await tx
				.update(settings)
				.set(parsed.data)
				.where(eq(settings.id, settingsRow.id));
		} else {
			await tx.insert(settings).values(parsed.data);
		}

		return { success: true };
	});

	if (result.success) {
		updateTag('settings');
		revalidatePath('/dashboard/settings');
	}

	return result;
};
