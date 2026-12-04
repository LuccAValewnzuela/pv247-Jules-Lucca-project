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
	noteIdSchema,
	type ClientNoteActionState,
	type ClientNoteFieldErrors
} from '@/lib/client-notes';

type ParsedNoteForm =
	| { errors: ClientNoteFieldErrors }
	| { data: { noteDate: Date; content: string } };

const parseNoteForm = (formData: FormData): ParsedNoteForm => {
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

	return { data: { noteDate, content: parsed.data.content } };
};

const findNote = async (formData: FormData) => {
	const parsedId = noteIdSchema.safeParse(formData.get('noteId'));
	if (!parsedId.success) return undefined;

	return db.query.clientNotes.findFirst({
		where: eq(clientNotes.id, parsedId.data),
		columns: { id: true, clientId: true }
	});
};

const clientPath = (clientId: string) => `/dashboard/clients/${clientId}`;

export const createClientNote = async (
	_prevState: ClientNoteActionState,
	formData: FormData
): Promise<ClientNoteActionState> => {
	await assertTherapist();

	const parsedClientId = clientIdSchema.safeParse(formData.get('clientId'));
	if (!parsedClientId.success) {
		return { message: 'Invalid client.' };
	}

	const form = parseNoteForm(formData);
	if ('errors' in form) {
		return { errors: form.errors };
	}

	const client = await db.query.clients.findFirst({
		where: eq(clients.id, parsedClientId.data),
		columns: { id: true }
	});
	if (!client) {
		return { message: 'Client not found.' };
	}

	await db.insert(clientNotes).values({ clientId: client.id, ...form.data });

	revalidatePath(clientPath(client.id));

	return { success: true };
};

export const updateClientNote = async (
	_prevState: ClientNoteActionState,
	formData: FormData
): Promise<ClientNoteActionState> => {
	await assertTherapist();

	const form = parseNoteForm(formData);
	if ('errors' in form) {
		return { errors: form.errors };
	}

	const note = await findNote(formData);
	if (!note) {
		return { message: 'Note not found.' };
	}

	await db
		.update(clientNotes)
		.set(form.data)
		.where(eq(clientNotes.id, note.id));

	revalidatePath(clientPath(note.clientId));

	return { success: true };
};

export const deleteClientNote = async (
	_prevState: ClientNoteActionState,
	formData: FormData
): Promise<ClientNoteActionState> => {
	await assertTherapist();

	const note = await findNote(formData);
	if (!note) {
		return { message: 'Note not found.' };
	}

	await db.delete(clientNotes).where(eq(clientNotes.id, note.id));

	revalidatePath(clientPath(note.clientId));

	return { success: true };
};
