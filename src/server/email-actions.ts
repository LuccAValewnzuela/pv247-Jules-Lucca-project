import 'server-only';
import nodemailer from 'nodemailer';

import { EmailActionState, EmailInfo } from '@/lib/email';

const SMTP_EMAIL = process.env.GMAIL_USER;
const EMAIL_PASSWORD = process.env.GOOGLE_APP_PASSWORD;

const mailTransport = nodemailer.createTransport({
	service: 'gmail',
	auth: {
		user: SMTP_EMAIL,
		pass: EMAIL_PASSWORD
	}
});

export const sendEmail = async ({
	from,
	to,
	subject,
	body
}: EmailInfo): Promise<EmailActionState> => {
	if (!mailTransport) {
		return {
			success: false,
			error: { message: 'Email service is not configured.' }
		};
	}
	try {
		const info = await mailTransport.sendMail({
			from,
			to,
			subject,
			html: body
		});
		return { success: true, message: info.message };
	} catch (error) {
		return {
			success: false,
			error: {
				message: error instanceof Error ? error.message : 'Failed to send email'
			}
		};
	}
};
