'use client';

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
	formatLabels,
	initialBookingActionState
} from '@/lib/bookings';
import { cancelBooking, confirmBooking } from '@/server/booking-actions';
import type { MonthBooking } from '@/server/bookings';

import { RescheduleForm } from './reschedule-form';
import { StatusBadge } from './status-badge';

type BookingDetailsProps = {
	booking: MonthBooking;
	isTherapist: boolean;
};

// mounted with key={booking.id}, so the local state resets for every booking
export const BookingDetails = ({
	booking,
	isTherapist
}: BookingDetailsProps) => {
	const [confirmingCancel, setConfirmingCancel] = useState(false);
	const [rescheduling, setRescheduling] = useState(false);
	const [confirmState, confirmAction, confirmPending] = useActionState(
		confirmBooking,
		initialBookingActionState
	);
	const [cancelState, cancelAction, cancelPending] = useActionState(
		cancelBooking,
		initialBookingActionState
	);

	const isOpen = booking.status === 'pending' || booking.status === 'confirmed';
	const cancellable = canCancel(booking.status, booking.startsAt, isTherapist);
	const busy = confirmPending || cancelPending;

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
					<dd>{formatLabels[booking.format]}</dd>
				</div>
				<div className="col-span-2">
					<dt className="text-muted-foreground">Note</dt>
					<dd className="whitespace-pre-wrap">
						{booking.notes?.trim() || 'No note'}
					</dd>
				</div>
			</dl>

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

			{isOpen && !rescheduling && (
				<DialogFooter>
					{confirmingCancel ? (
						<form
							action={cancelAction}
							className="flex flex-wrap items-center justify-end gap-2"
						>
							<input type="hidden" name="bookingId" value={booking.id} />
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
						</>
					)}
				</DialogFooter>
			)}
		</>
	);
};
