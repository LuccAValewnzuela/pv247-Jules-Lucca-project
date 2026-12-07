'use client';

import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import { useActionState, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/components/ui/dialog';
import { FormAlert } from '@/components/ui/field-error';
import {
	formatDuration,
	formatPriceCents,
	formatPragueDateTime,
	formatTimeRange
} from '@/lib/availability';
import {
	canCancel,
	canComplete,
	formatLabels,
	initialBookingActionState
} from '@/lib/bookings';
import {
	cancelBooking,
	completeBooking,
	confirmBooking
} from '@/server/booking-actions';
import type { MonthBooking } from '@/server/bookings';

import { Field, FieldLabel } from '../ui/field';
import { Input } from '../ui/input';
import { RescheduleForm } from './reschedule-form';
import { StatusBadge } from './status-badge';

type BookingDetailsProps = {
	booking: MonthBooking;
	isTherapist: boolean;
	bankIban?: string;
};

type PaymentQrCodeProps = {
	iban: string;
	priceCents: number;
};

export const PaymentQrCode = ({ iban, priceCents }: PaymentQrCodeProps) => {
	const value = `SPD*1.0*ACC:${iban}*AM:${(priceCents / 100).toFixed(2)}*CC:EUR`;
	return (
		<div className="flex flex-col gap-5 rounded-lg border p-3">
			<p className="text-md font-semibold">Pay your booking scanning the QR</p>
			<QRCodeSVG value={value} size={150} level="M" className="self-center" />
			<p className="text-muted-foreground self-center">IBAN: {iban}</p>
		</div>
	);
};

export const BookingDetails = ({
	booking,
	isTherapist,
	bankIban
}: BookingDetailsProps) => {
	const [confirmingCancel, setConfirmingCancel] = useState(false);
	const [rescheduling, setRescheduling] = useState(false);
	const [payment, setPayment] = useState(false);
	const [confirmState, confirmAction, confirmPending] = useActionState(
		confirmBooking,
		initialBookingActionState
	);
	const [cancelState, cancelAction, cancelPending] = useActionState(
		cancelBooking,
		initialBookingActionState
	);
	const [completeState, completeAction, completePending] = useActionState(
		completeBooking,
		initialBookingActionState
	);

	const isOpen = booking.status === 'pending' || booking.status === 'confirmed';
	const cancellable = canCancel(booking.status, booking.startsAt, isTherapist);
	const completable =
		isTherapist && canComplete(booking.status, booking.startsAt);
	const busy = confirmPending || cancelPending || completePending;

	return (
		<>
			<DialogHeader>
				<div className="flex flex-wrap items-center gap-2 pr-6">
					<DialogTitle>
						{isTherapist ? booking.client.name : booking.sessionType.name}
					</DialogTitle>
					<StatusBadge status={booking.status} />
				</div>
				<DialogDescription>
					{isTherapist && `${booking.sessionType.name} · `}
					{formatPragueDateTime(booking.startsAt)}
				</DialogDescription>
			</DialogHeader>

			<dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
				<div>
					<dt className="text-muted-foreground">Time</dt>
					<dd>{formatTimeRange(booking.startsAt, booking.endsAt)}</dd>
				</div>
				<div>
					<dt className="text-muted-foreground">Duration</dt>
					<dd>{formatDuration(booking.startsAt, booking.endsAt)}</dd>
				</div>
				<div>
					<dt className="text-muted-foreground">Price</dt>
					<dd>{formatPriceCents(booking.priceCents)}</dd>
				</div>
				<div>
					<dt className="text-muted-foreground">Format</dt>
					<dd>
						{formatLabels[booking.format]}
						{booking.format === 'online' && booking.videoCallUrl && (
							<>
								<Link
									className="text-primary ml-2 underline-offset-4 hover:underline"
									href={booking.videoCallUrl}
								>
									(Join online session)
								</Link>
							</>
						)}
					</dd>
				</div>
				<div className="col-span-2">
					<dt className="text-muted-foreground">Note</dt>
					<dd className="whitespace-pre-wrap">
						{booking.notes?.trim() || 'No note'}
					</dd>
				</div>
				{!isTherapist && isOpen && (
					<div className="col-span-2">
						<dt className="text-muted-foregorund">Payment</dt>
						<dd className="whitespace-pre-wrap">
							<Button
								type="button"
								variant="link"
								className="px-0"
								onClick={() => setPayment(!payment)}
							>
								{payment ? 'Hide payment QR' : 'Show payment QR'}
							</Button>
						</dd>
					</div>
				)}
			</dl>
			{!isTherapist &&
				payment &&
				isOpen &&
				(bankIban ? (
					<PaymentQrCode iban={bankIban} priceCents={booking.priceCents} />
				) : (
					<p className="text-muted-foreground rounded-xl border border-dashed p-6 text-sm">
						Therapist has no bank account setted yet.
					</p>
				))}
			{isTherapist && rescheduling && isOpen && (
				<RescheduleForm
					booking={booking}
					onClose={() => setRescheduling(false)}
				/>
			)}

			{isOpen && !cancellable && (
				<p className="text-muted-foreground text-sm">
					Cancellation closes 48 hours before the session.
				</p>
			)}
			<FormAlert message={confirmState.message} />
			<FormAlert message={cancelState.message} />
			<FormAlert message={completeState.message} />

			{isOpen && !rescheduling && (
				<DialogFooter>
					{confirmingCancel ? (
						<form action={cancelAction} className="flex w-full flex-col gap-3">
							<input type="hidden" name="bookingId" value={booking.id} />
							<Field>
								<FieldLabel htmlFor="cancel-reason">
									Reason (optional)
								</FieldLabel>
								<Input
									id="cancel-reason"
									name="reason"
									disabled={cancelPending}
								/>
							</Field>
							<div className="flex flex-wrap items-center justify-end gap-2">
								<p className="text-muted-foreground mr-auto text-sm">
									Cancel this booking?
								</p>
								<Button
									type="button"
									variant="outline"
									disabled={cancelPending}
									onClick={() => setConfirmingCancel(false)}
								>
									Keep booking
								</Button>
								<Button
									type="submit"
									variant="destructive"
									disabled={cancelPending}
								>
									{cancelPending ? 'Cancelling...' : 'Yes, cancel'}
								</Button>
							</div>
						</form>
					) : (
						<>
							{cancellable && (
								<Button
									type="button"
									variant="destructive"
									disabled={busy}
									onClick={() => setConfirmingCancel(true)}
								>
									Cancel booking
								</Button>
							)}
							{isTherapist && (
								<Button
									type="button"
									variant="outline"
									disabled={busy}
									onClick={() => setRescheduling(true)}
								>
									Reschedule
								</Button>
							)}
							{isTherapist && booking.status === 'pending' && (
								<form action={confirmAction}>
									<input type="hidden" name="bookingId" value={booking.id} />
									<Button type="submit" disabled={busy}>
										{confirmPending ? 'Confirming...' : 'Confirm booking'}
									</Button>
								</form>
							)}
							{completable && (
								<form action={completeAction}>
									<input type="hidden" name="bookingId" value={booking.id} />
									<Button type="submit" disabled={busy}>
										{completePending ? 'Completing...' : 'Mark as completed'}
									</Button>
								</form>
							)}
						</>
					)}
				</DialogFooter>
			)}
		</>
	);
};
