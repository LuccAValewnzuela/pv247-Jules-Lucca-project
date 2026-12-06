import 'server-only';

import { Resend } from 'resend';

import { EmailActionState, EmailInfo } from '@/lib/email';

const resend = process.env.RESEND_API_KEY
	? new Resend(process.env.RESEND_API_KEY)
	: null;

export const sendEmail = async ({
	from,
	to,
	subject,
	body
}: EmailInfo): Promise<EmailActionState> => {
	if (!resend) {
		return {
			success: false,
			error: { status: null, message: 'Email service is not configured.' }
		};
	}

	const { data, error } = await resend.emails.send({
		from,
		to,
		subject,
		html: body
	});

	if (error) {
		return {
			success: false,
			error: { status: error.statusCode, message: error.message }
		};
	}

	return { success: true, message: data?.id };
};