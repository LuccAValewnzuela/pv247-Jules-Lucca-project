import z from 'zod';

export const contactMessageIdSchema = z
	.string()
	.regex(/^[0-9a-f]{32}$/, 'Invalid message.');

export const contactFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, 'Name is required.')
		.max(120, 'Name is too long.'),
	email: z.email('Enter a valid email.').max(254, 'Email is too long.'),
	message: z
		.string()
		.trim()
		.min(10, 'Message is too short.')
		.max(5000, 'Message is too long.')
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
export type ContactFieldErrors = Partial<
	Record<keyof ContactFormValues, string[]>
>;
export type ContactActionState = {
	errors?: ContactFieldErrors;
	message?: string;
	success?: boolean;
};

export const initialContactActionState: ContactActionState = {};
