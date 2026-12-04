import z from 'zod';

const ID_PATTERN = /^[0-9a-f]{32}$/;

export const clientIdSchema = z.string().regex(ID_PATTERN, 'Invalid client.');
export const noteIdSchema = z.string().regex(ID_PATTERN, 'Invalid note.');

export const clientNoteFormSchema = z.object({
	noteDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter a valid date.'),
	content: z
		.string()
		.trim()
		.min(1, 'Note is required.')
		.max(5000, 'Note is too long.')
});

export type ClientNoteFormValues = z.infer<typeof clientNoteFormSchema>;
export type ClientNoteFieldErrors = Partial<
	Record<keyof ClientNoteFormValues, string[]>
>;
export type ClientNoteActionState = {
	errors?: ClientNoteFieldErrors;
	message?: string;
	success?: boolean;
};

export const initialClientNoteActionState: ClientNoteActionState = {};
