'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

import { assertTherapist } from '@/auth/session';
import { db } from '@/db/client';
import { clientNotes, clients } from '@/db/schema';
import { parsePragueDateTimeLocal } from '@/lib/availability';
import {
	clientIdSchema,
	clientNoteFormSchema,
	type ClientNoteActionState
} from '@/lib/client-notes';

export const createClientNote = async (
	_prevState: ClientNoteActionState,
	formData: FormData
): Promise<ClientNoteActionState> => {
	await assertTherapist();

	const parsedClientId = clientIdSchema.safeParse(formData.get('clientId'));
	if (!parsedClientId.success) {
		return { message: 'Invalid client.' };
	}

	const parsed = clientNoteFormSchema.safeParse({
		noteDate: formData.get('noteDate'),
		content: formData.get('content')
	});
	if (!parsed.success) {
		return { errors: parsed.error.flatten().fieldErrors };
	}

	const noteDate = parsePragueDateTimeLocal(`${parsed.data.noteDate}T00:00`);
	if (!noteDate) {
		return { errors: { noteDate: ['Enter a valid date.'] } };
	}

	const client = await db.query.clients.findFirst({
		where: eq(clients.id, parsedClientId.data),
		columns: { id: true }
	});
	if (!client) {
		return { message: 'Client not found.' };
	}

	await db.insert(clientNotes).values({
		clientId: client.id,
		noteDate,
		content: parsed.data.content
	});

	revalidatePath(`/dashboard/clients/${client.id}`);

	return { success: true };
};
