'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

import { assertTherapist } from '@/auth/session';
import { db } from '@/db/client';
import { contactMessages } from '@/db/schema';
import {
	contactFormSchema,
	contactMessageIdSchema,
	type ContactActionState
} from '@/lib/contact';

const messagesPath = '/dashboard/messages';

export const sendContactMessage = async (
	_prevState: ContactActionState,
	formData: FormData
): Promise<ContactActionState> => {
	const parsed = contactFormSchema.safeParse({
		name: formData.get('name'),
		email: formData.get('email'),
		message: formData.get('message')
	});
	if (!parsed.success) {
		return { errors: parsed.error.flatten().fieldErrors };
	}

	await db.insert(contactMessages).values(parsed.data);

	revalidatePath(messagesPath);

	return { success: true };
};

export const markMessageHandled = async (
	_prevState: ContactActionState,
	formData: FormData
): Promise<ContactActionState> => {
	await assertTherapist();

	const parsedId = contactMessageIdSchema.safeParse(formData.get('id'));
	if (!parsedId.success) {
		return { message: 'Invalid message.' };
	}

	const updated = await db
		.update(contactMessages)
		.set({ handledAt: new Date() })
		.where(eq(contactMessages.id, parsedId.data))
		.returning({ id: contactMessages.id });
	if (updated.length === 0) {
		return { message: 'Message not found.' };
	}

	revalidatePath(messagesPath);

	return { success: true };
};
