'use client';

import {
	useActionState,
	useMemo,
	useRef,
	useState,
	useTransition
} from 'react';

import { Button } from '@/components/ui/button';
import {
	Field,
	FieldLabel,
	FieldLegend,
	FieldSet
} from '@/components/ui/field';
import { FieldError, FormAlert } from '@/components/ui/field-error';
import { Input } from '@/components/ui/input';
import {
	NativeSelect,
	NativeSelectOption
} from '@/components/ui/native-select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { formatPriceCents } from '@/lib/availability';
import {
	formatLabels,
	initialBookingActionState,
	type BookingFormat,
	type SlotOption
} from '@/lib/bookings';
import {
	createBooking,
	createTherapistBooking,
	getSlotsForSessionType
} from '@/server/booking-actions';
import type { ActiveSessionType } from '@/server/bookings';

type ClientOption = {
	id: string;
	name: string;
	email: string;
};

type BookingFormProps = {
	sessionTypes: ActiveSessionType[];
	initialSlots: SlotOption[];
	defaultSessionTypeId: string;
	isTherapist: boolean;
	clients: ClientOption[];
};

export const BookingForm = ({
	sessionTypes,
	initialSlots,
	defaultSessionTypeId,
	isTherapist,
	clients
}: BookingFormProps) => {
	const [state, formAction, pending] = useActionState(
		isTherapist ? createTherapistBooking : createBooking,
		initialBookingActionState
	);
	const [clientId, setClientId] = useState(
		isTherapist ? (clients[0]?.id ?? 'new') : ''
	);
	const [sessionTypeId, setSessionTypeId] = useState(defaultSessionTypeId);
	const [slots, setSlots] = useState(initialSlots);
	const [selectedDay, setSelectedDay] = useState(initialSlots[0]?.date ?? '');
	const [selectedSlot, setSelectedSlot] = useState('');
	const [format, setFormat] = useState<BookingFormat>('in_person');
	const [slotsLoading, startTransition] = useTransition();
	const latestRequest = useRef(sessionTypeId);

	const slotsForDay = useMemo(
		() => slots.filter(slot => slot.date === selectedDay),
		[slots, selectedDay]
	);

	const handleSessionTypeChange = (value: string) => {
		setSessionTypeId(value);
		setSelectedSlot('');
		latestRequest.current = value;

		startTransition(async () => {
			const { slots: nextSlots } = await getSlotsForSessionType(value);
			if (latestRequest.current !== value) return;

			setSlots(nextSlots);
			setSelectedDay(current =>
				nextSlots.some(slot => slot.date === current)
					? current
					: (nextSlots[0]?.date ?? '')
			);
		});
	};

	const handleDayChange = (value: string) => {
		setSelectedDay(value);
		setSelectedSlot('');
	};

	const clientIdError = Boolean(state.errors?.clientId?.length);
	const clientNameError = Boolean(state.errors?.clientName?.length);
	const clientEmailError = Boolean(state.errors?.clientEmail?.length);
	const clientPhoneError = Boolean(state.errors?.clientPhone?.length);
	const startsAtError = Boolean(state.errors?.startsAt?.length);
	const notesError = Boolean(state.errors?.notes?.length);

	return (
		<form action={formAction} className="flex flex-col gap-5">
			{isTherapist && (
				<>
					<Field data-invalid={clientIdError}>
						<FieldLabel htmlFor="client">Client</FieldLabel>
						<NativeSelect
							id="client"
							value={clientId}
							onChange={event => setClientId(event.target.value)}
							disabled={pending}
							required
							aria-invalid={clientIdError}
							aria-describedby={clientIdError ? 'client-error' : undefined}
						>
							{clients.map(client => (
								<NativeSelectOption key={client.id} value={client.id}>
									{client.name} · {client.email}
								</NativeSelectOption>
							))}
							<NativeSelectOption value="new">New client</NativeSelectOption>
						</NativeSelect>
						{clientId !== 'new' && (
							<input type="hidden" name="clientId" value={clientId} />
						)}
						<FieldError
							id={clientIdError ? 'client-error' : undefined}
							messages={state.errors?.clientId}
						/>
					</Field>

					{clientId === 'new' && (
						<>
							<Field data-invalid={clientNameError}>
								<FieldLabel htmlFor="clientName">Client name</FieldLabel>
								<Input
									id="clientName"
									name="clientName"
									maxLength={120}
									disabled={pending}
									required
									aria-invalid={clientNameError}
									aria-describedby={
										clientNameError ? 'clientName-error' : undefined
									}
								/>
								<FieldError
									id={clientNameError ? 'clientName-error' : undefined}
									messages={state.errors?.clientName}
								/>
							</Field>

							<Field data-invalid={clientEmailError}>
								<FieldLabel htmlFor="clientEmail">Client email</FieldLabel>
								<Input
									id="clientEmail"
									name="clientEmail"
									type="email"
									maxLength={254}
									disabled={pending}
									required
									aria-invalid={clientEmailError}
									aria-describedby={
										clientEmailError ? 'clientEmail-error' : undefined
									}
								/>
								<FieldError
									id={clientEmailError ? 'clientEmail-error' : undefined}
									messages={state.errors?.clientEmail}
								/>
							</Field>

							<Field data-invalid={clientPhoneError}>
								<FieldLabel htmlFor="clientPhone">Phone (optional)</FieldLabel>
								<Input
									id="clientPhone"
									name="clientPhone"
									type="tel"
									maxLength={80}
									disabled={pending}
									aria-invalid={clientPhoneError}
									aria-describedby={
										clientPhoneError ? 'clientPhone-error' : undefined
									}
								/>
								<FieldError
									id={clientPhoneError ? 'clientPhone-error' : undefined}
									messages={state.errors?.clientPhone}
								/>
							</Field>
						</>
					)}
				</>
			)}

			<Field>
				<FieldLabel htmlFor="sessionTypeId">Session type</FieldLabel>
				<NativeSelect
					id="sessionTypeId"
					name="sessionTypeId"
					value={sessionTypeId}
					onChange={event => handleSessionTypeChange(event.target.value)}
					disabled={pending || slotsLoading}
					required
				>
					{sessionTypes.map(sessionType => (
						<NativeSelectOption key={sessionType.id} value={sessionType.id}>
							{sessionType.name} · {formatPriceCents(sessionType.priceCents)} ·{' '}
							{sessionType.durationMinutes} min
						</NativeSelectOption>
					))}
				</NativeSelect>
			</Field>

			<div className="grid gap-5 sm:grid-cols-2">
				<Field>
					<FieldLabel htmlFor="day">Day</FieldLabel>
					<Input
						id="day"
						type="date"
						value={selectedDay}
						min={slots[0]?.date}
						max={slots[slots.length - 1]?.date}
						onChange={event => handleDayChange(event.target.value)}
						disabled={pending || slotsLoading || slots.length === 0}
						required
					/>
				</Field>

				<Field data-invalid={startsAtError}>
					<FieldLabel htmlFor="startsAt">Time</FieldLabel>
					<NativeSelect
						id="startsAt"
						name="startsAt"
						value={selectedSlot}
						onChange={event => setSelectedSlot(event.target.value)}
						disabled={pending || slotsLoading || slotsForDay.length === 0}
						required
						aria-invalid={startsAtError}
						aria-describedby={startsAtError ? 'startsAt-error' : undefined}
					>
						<NativeSelectOption value="">
							{slotsLoading ? 'Loading times...' : 'Choose a time'}
						</NativeSelectOption>
						{slotsForDay.map(slot => (
							<NativeSelectOption key={slot.value} value={slot.value}>
								{slot.label}
							</NativeSelectOption>
						))}
					</NativeSelect>
					<FieldError
						id={startsAtError ? 'startsAt-error' : undefined}
						messages={state.errors?.startsAt}
					/>
					{!slotsLoading && slots.length === 0 && (
						<p className="text-muted-foreground text-sm">
							No slots available for this session type.
						</p>
					)}
					{!slotsLoading && slots.length > 0 && slotsForDay.length === 0 && (
						<p className="text-muted-foreground text-sm">
							No times available on this day.
						</p>
					)}
				</Field>
			</div>

			<FieldSet disabled={pending}>
				<FieldLegend variant="label">Format</FieldLegend>
				<RadioGroup
					name="format"
					value={format}
					onValueChange={value => setFormat(value as BookingFormat)}
					className="flex flex-wrap gap-6"
				>
					{(Object.keys(formatLabels) as BookingFormat[]).map(value => (
						<Field key={value} orientation="horizontal" className="w-auto">
							<RadioGroupItem value={value} id={`format-${value}`} />
							<FieldLabel htmlFor={`format-${value}`} className="font-normal">
								{formatLabels[value]}
							</FieldLabel>
						</Field>
					))}
				</RadioGroup>
			</FieldSet>

			<Field data-invalid={notesError}>
				<FieldLabel htmlFor="notes">Note (optional)</FieldLabel>
				<Textarea
					id="notes"
					name="notes"
					maxLength={1000}
					disabled={pending}
					aria-invalid={notesError}
					aria-describedby={notesError ? 'notes-error' : undefined}
				/>
				<FieldError
					id={notesError ? 'notes-error' : undefined}
					messages={state.errors?.notes}
				/>
			</Field>

			<FormAlert message={state.message} />

			<Button
				type="submit"
				disabled={pending || slotsLoading || !selectedSlot}
				className="self-end"
			>
				{pending
					? 'Creating...'
					: isTherapist
						? 'Create booking'
						: 'Book session'}
			</Button>
		</form>
	);
};
