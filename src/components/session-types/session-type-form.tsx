'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { FieldError, FormAlert } from '@/components/ui/field-error';
import { Input } from '@/components/ui/input';
import { SessionType } from '@/db/schema';
import { initialSessionTypeActionState } from '@/lib/session-types';
import {
	createSessionType,
	updateSessionTypeForm
} from '@/server/session-type-actions';

type SessionTypeFormProps = {
	sessionType?: Pick<
		SessionType,
		'id' | 'name' | 'description' | 'durationMinutes' | 'priceCents'
	>;
};

export const SessionTypeForm = ({ sessionType }: SessionTypeFormProps) => {
	const action = sessionType ? updateSessionTypeForm : createSessionType;
	const [state, formAction, pending] = useActionState(
		action,
		initialSessionTypeActionState
	);

	return (
		<form action={formAction} className="flex flex-col gap-5">
			{sessionType && <Input type="hidden" name="id" value={sessionType.id} />}

			<Field>
				<FieldLabel htmlFor="name">Name</FieldLabel>
				<Input
					id="name"
					name="name"
					type="text"
					defaultValue={sessionType?.name}
					required
				/>
				<FieldError messages={state.errors?.name} />
			</Field>

			<Field>
				<FieldLabel htmlFor="description">Description</FieldLabel>
				<Input
					id="description"
					name="description"
					type="text"
					defaultValue={sessionType?.description}
					required
				/>
				<FieldError messages={state.errors?.description} />
			</Field>

			<Field>
				<FieldLabel htmlFor="durationMinutes">Duration, in minutes</FieldLabel>
				<Input
					id="durationMinutes"
					name="durationMinutes"
					type="number"
					min={1}
					step={1}
					defaultValue={sessionType?.durationMinutes}
					required
				/>
				<FieldError messages={state.errors?.durationMinutes} />
			</Field>

			<Field>
				<FieldLabel htmlFor="price">Price</FieldLabel>
				<Input
					id="price"
					name="price"
					type="number"
					min={0}
					step={0.01}
					defaultValue={
						sessionType ? (sessionType.priceCents / 100).toFixed(2) : undefined
					}
					required
				/>
				<FieldError messages={state.errors?.price} />
			</Field>

			<FormAlert message={state.message} />

			<Button type="submit" disabled={pending} className="self-end">
				{pending
					? 'Saving...'
					: sessionType
						? 'Save changes'
						: 'Create session type'}
			</Button>
		</form>
	);
};
