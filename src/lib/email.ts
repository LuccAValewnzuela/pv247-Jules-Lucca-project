import { formatPragueDate, formatTimeRange } from '@/lib/availability';
import { BookingFormat } from './bookings';

export type EmailInfo = {
	from: string;
	to: string;
	subject: string;
	body: string;
};

type ClientInfo = {
	name: string;
	email: string;
};

type BookingInfo = {
	startsAt: Date;
	endsAt: Date;
	sessionType: string;
	format: BookingFormat;
	notes?: string | null;
	videoCallUrl?: string | null;
};

type EmailContext = {
	toTherapist: boolean;
	client: ClientInfo;
	booking: BookingInfo;
	reason?: string;
};

type EmailActionError = {
    status: number | null;
    message: string;
};

export type EmailActionState =  {
    error? : EmailActionError;
    message?: string;
    success: boolean;
};

const escapeHtml = (value: string) =>
	value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');

export const buildBookingEmail = ({ toTherapist, client, booking }: EmailContext) => {
	const safeClientName = escapeHtml(client.name);
	const safeClientEmail = escapeHtml(client.email);
	const safeSessionType = escapeHtml(booking.sessionType);

	return `<table width="100%" cellpadding="0" cellspacing="0" style="padding:30px 10px;">
                <tr>
                <td align="center">
                    <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px; background:#ffffff; border-radius:10px; overflow:hidden;">
                    <tr>
                        <td style="background:#52796f; padding:25px; text-align:center; color:#ffffff;">
                        <h2 style="margin:0;">New Booking</h2>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:30px;">
                        <p>Hello ${toTherapist ? 'Therapist' : safeClientName},</p>
                        <p>${toTherapist ? 'A new session has been booked' : 'Your booking has been confirmed'}.</p>

                        <table width="100%" cellpadding="10" style="background:#f5f7f6; border-radius:8px;">
                            ${toTherapist ? `<tr><td><strong>Client:</strong> ${safeClientName} (${safeClientEmail})</td></tr>` : ''}
                            <tr><td><strong>Date:</strong> ${formatPragueDate(booking.startsAt)}</td></tr>
                            <tr><td><strong>Time:</strong> ${formatTimeRange(booking.startsAt, booking.endsAt)}</td></tr>
                            <tr><td><strong>Session type:</strong> ${safeSessionType}</td></tr>
                            <tr><td><strong>Format:</strong> ${booking.format === 'in_person' ? 'In person' : 'Online'}</td></tr>
                            ${booking.videoCallUrl ? `<tr><td><strong>Video call link:</strong> ${escapeHtml(booking.videoCallUrl)}</td></tr>` : ''}
                            ${booking.notes ? `<tr><td><strong>Notes:</strong> ${escapeHtml(booking.notes)}</td></tr>` : ''}
                        </table>

                        <p>Please log in to your account to view the booking details.</p>

                        </td>
                    </tr>
                    </table>
                </td>
                </tr>
            </table>`;
};

export const buildCancellationEmail = ({ toTherapist, client, booking, reason }: EmailContext) => {
	const safeClientName = escapeHtml(client.name);
	const safeClientEmail = escapeHtml(client.email);
	const safeSessionType = escapeHtml(booking.sessionType);

	return `<table width="100%" cellpadding="0" cellspacing="0" style="padding:30px 10px;">
                <tr>
                <td align="center">
                    <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px; background:#fff; border-radius:10px; overflow:hidden;">
                    <tr>
                        <td style="background:#52796f; padding:25px; text-align:center; color:#fff;">
                        <h2 style="margin:0;">Booking Cancelled</h2>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:30px;">
                        <p>Hello ${toTherapist ? 'Therapist' : safeClientName},</p>
                        <p>${toTherapist ? 'A booking' : 'Your booking'} has been cancelled.</p>

                        <table width="100%" cellpadding="10" style="background:#f5f7f6; border-radius:8px;">
                            ${toTherapist ? `<tr><td><strong>Client:</strong> ${safeClientName} (${safeClientEmail})</td></tr>` : ''}
                            <tr><td><strong>Date:</strong> ${formatPragueDate(booking.startsAt)}</td></tr>
                            <tr><td><strong>Time:</strong> ${formatTimeRange(booking.startsAt, booking.endsAt)}</td></tr>
                            <tr><td><strong>Session type:</strong> ${safeSessionType}</td></tr>
                            ${reason ? `<tr><td><strong>Reason:</strong> ${escapeHtml(reason)}</td></tr>` : ''}
                        </table>
                        </td>
                    </tr>
                    </table>
                </td>
                </tr>
            </table>`;
};

export const buildRescheduleEmail = ({ client, booking, reason }: EmailContext) => {
	const safeClientName = escapeHtml(client.name);
	const safeSessionType = escapeHtml(booking.sessionType);

	return `<table width="100%" cellpadding="0" cellspacing="0" style="padding:30px 10px;">
                <tr>
                <td align="center">
                    <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px; background:#fff; border-radius:10px; overflow:hidden;">
                    <tr>
                        <td style="background:#52796f; padding:25px; text-align:center; color:#fff;">
                        <h2 style="margin:0;">Session Rescheduled</h2>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:30px;">
                        <p>Hello ${safeClientName},</p>
                        <p>Your booking has been rescheduled.</p>

                        <table width="100%" cellpadding="10" style="background:#edf4f1; border-radius:8px;">
                            <tr><td><strong>New booking date:</strong> ${formatPragueDate(booking.startsAt)}</td></tr>
                            <tr><td><strong>New booking time:</strong> ${formatTimeRange(booking.startsAt, booking.endsAt)}</td></tr>
                            <tr><td><strong>Session type:</strong> ${safeSessionType}</td></tr>
                            <tr><td><strong>Format:</strong> ${booking.format === 'in_person' ? 'In person' : 'Online'}</td></tr>
                            ${reason ? `<tr><td><strong>Reason:</strong> ${escapeHtml(reason)}</td></tr>` : ''}
                        </table>

                        <p>If the new time does not work for you, please contact your therapist to discuss alternative arrangements.</p>

                        </td>
                    </tr>
                    </table>
                </td>
                </tr>
            </table>`;
};
