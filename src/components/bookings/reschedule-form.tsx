'use client';

import { useActionState, useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { FieldError, FormAlert } from '@/components/ui/field-error';
import { Input } from '@/components/ui/input';
import {
	NativeSelect,
	NativeSelectOption
} from '@/components/ui/native-select';
import {
	initialBookingActionState,
	toPragueDateKey,
	type SlotOption
} from '@/lib/bookings';
import {
	getSlotsForSessionType,
	rescheduleBooking
} from '@/server/booking-actions';
import type { MonthBooking } from '@/server/bookings';

type RescheduleFormProps = {
	booking: MonthBooking;
	onClose: () => void;
};

export const RescheduleForm = ({ booking, onClose }: RescheduleFormProps) => {
	const [state, formAction, pending] = useActionState(
		rescheduleBooking,
		initialBookingActionState
	);
	const [slots, setSlots] = useState<SlotOption[]>([]);
	const [loading, setLoading] = useState(true);
	const [loadError, setLoadError] = useState<string>();
	const [selectedDay, setSelectedDay] = useState(() =>
		toPragueDateKey(booking.startsAt)
	);
	const [selectedSlot, setSelectedSlot] = useState('');

	useEffect(() => {
		let active = true;

		getSlotsForSessionType(booking.sessionTypeId, booking.id)
			.then(({ slots: nextSlots }) => {
				if (!active) return;

				setSlots(nextSlots);
				setSelectedDay(current =>
					nextSlots.some(slot => slot.date === current)
						? current
						: (nextSlots[0]?.date ?? '')
				);
				setLoading(false);
			})
			.catch(() => {
				if (!active) return;

				setLoadError('Could not load available times.');
				setLoading(false);
			});

		return () => {
			active = false;
		};
	}, [booking.id, booking.sessionTypeId]);

	const slotsForDay = useMemo(
		() => slots.filter(slot => slot.date === selectedDay),
		[slots, selectedDay]
	);
	const startsAtError = Boolean(state.errors?.startsAt?.length);

	return (
		<form
			action={formAction}
			className="flex flex-col gap-3 rounded-lg border p-3"
		>
			<input type="hidden" name="bookingId" value={booking.id} />

			<p className="text-sm font-medium">Reschedule booking</p>

			<Field>
				<FieldLabel htmlFor="reschedule-day">Day</FieldLabel>
				<Input
					id="reschedule-day"
					type="date"
					value={selectedDay}
					min={slots[0]?.date}
					max={slots[slots.length - 1]?.date}
					onChange={event => {
						setSelectedDay(event.target.value);
						setSelectedSlot('');
					}}
					disabled={pending || loading || slots.length === 0}
					required
				/>
			</Field>

			<Field data-invalid={startsAtError}>
				<FieldLabel htmlFor="reschedule-startsAt">Time</FieldLabel>
				<NativeSelect
					id="reschedule-startsAt"
					name="startsAt"
					value={selectedSlot}
					onChange={event => setSelectedSlot(event.target.value)}
					disabled={pending || loading || slotsForDay.length === 0}
					required
					aria-invalid={startsAtError}
					aria-describedby={
						startsAtError ? 'reschedule-startsAt-error' : undefined
					}
				>
					<NativeSelectOption value="">
						{loading ? 'Loading times...' : 'Choose a time'}
					</NativeSelectOption>
					{slotsForDay.map(slot => (
						<NativeSelectOption key={slot.value} value={slot.value}>
							{slot.label}
						</NativeSelectOption>
					))}
				</NativeSelect>
				<FieldError
					id={startsAtError ? 'reschedule-startsAt-error' : undefined}
					messages={state.errors?.startsAt}
				/>
				{!loading && slots.length === 0 && (
					<p className="text-muted-foreground text-sm">
						No slots available for this session type.
					</p>
				)}
				{!loading && slots.length > 0 && slotsForDay.length === 0 && (
					<p className="text-muted-foreground text-sm">
						No times available on this day.
					</p>
				)}
			</Field>

			<Field>
				<FieldLabel htmlFor="reason">Reason (optional)</FieldLabel>
				<Input
					id="reason"
					name="reason"
					type="text"
					disabled={pending || loading}
				/>
			</Field>

			<FormAlert message={loadError} />
			<FormAlert message={state.message} />

			<div className="flex flex-wrap gap-2">
				<Button
					type="submit"
					size="sm"
					disabled={pending || loading || !selectedSlot}
				>
					{pending ? 'Rescheduling...' : 'Save new time'}
				</Button>
				<Button
					type="button"
					variant="outline"
					size="sm"
					disabled={pending}
					onClick={onClose}
				>
					Keep original time
				</Button>
			</div>
		</form>
	);
};
