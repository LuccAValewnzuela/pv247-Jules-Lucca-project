'use client';

import { useActionState, useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { FieldError, FormAlert } from '@/components/ui/field-error';
import { Input } from '@/components/ui/input';
import { initialAvailabilityActionState } from '@/lib/availability';
import { createAvailabilityBlock } from '@/server/availability-actions';

export const AvailabilityForm = () => {
	const [state, formAction, pending] = useActionState(
		createAvailabilityBlock,
		initialAvailabilityActionState
	);
	const formRef = useRef<HTMLFormElement>(null);

	useEffect(() => {
		if (state.success) formRef.current?.reset();
	}, [state]);

	const startError = Boolean(state.errors?.startsAt?.length);
	const endError = Boolean(state.errors?.endsAt?.length);

	return (
		<form
			ref={formRef}
			action={formAction}
			className="grid gap-5 sm:grid-cols-2"
		>
			<Field data-invalid={startError}>
				<FieldLabel htmlFor="startsAt">Start</FieldLabel>
				<Input
					id="startsAt"
					name="startsAt"
					type="datetime-local"
					disabled={pending}
					required
					aria-invalid={startError}
					aria-describedby={startError ? 'startsAt-error' : undefined}
				/>
				<FieldError
					id={startError ? 'startsAt-error' : undefined}
					messages={state.errors?.startsAt}
				/>
			</Field>

			<Field data-invalid={endError}>
				<FieldLabel htmlFor="endsAt">End</FieldLabel>
				<Input
					id="endsAt"
					name="endsAt"
					type="datetime-local"
					disabled={pending}
					required
					aria-invalid={endError}
					aria-describedby={endError ? 'endsAt-error' : undefined}
				/>
				<FieldError
					id={endError ? 'endsAt-error' : undefined}
					messages={state.errors?.endsAt}
				/>
			</Field>

			<FormAlert message={state.message} className="sm:col-span-2" />

			<Button
				type="submit"
				disabled={pending}
				className="sm:col-span-2 sm:justify-self-end"
			>
				{pending ? 'Adding...' : 'Add availability block'}
			</Button>
		</form>
	);
};
