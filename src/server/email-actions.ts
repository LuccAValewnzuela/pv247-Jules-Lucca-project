'use server';
import { EmailActionState, EmailInfo } from '@/lib/email';
import { Resend } from 'resend';

const RESEND_API = process.env.RESEND_API_KEY;

const resend = new Resend(RESEND_API);

const sendEmail = async ({from, to, subject, body} : EmailInfo): Promise<EmailActionState> => {
    const { data, error } = await resend.emails.send({ from, to, subject, html: body });

    if(error) {
        return { success: false, error: { status: error.statusCode, message: error.message } };
    }

    return { success: true, message: data.id };
};