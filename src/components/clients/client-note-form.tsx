'use client';

import { useActionState, useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { FieldError, FormAlert } from '@/components/ui/field-error';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { initialClientNoteActionState } from '@/lib/client-notes';
import { createClientNote } from '@/server/client-note-actions';

type ClientNoteFormProps = {
	clientId: string;
	today: string;
};

export const ClientNoteForm = ({ clientId, today }: ClientNoteFormProps) => {
	const [state, formAction, pending] = useActionState(
		createClientNote,
		initialClientNoteActionState
	);
	const formRef = useRef<HTMLFormElement>(null);

	useEffect(() => {
		if (state.success) formRef.current?.reset();
	}, [state]);

	const dateError = Boolean(state.errors?.noteDate?.length);
	const contentError = Boolean(state.errors?.content?.length);

	return (
		<form ref={formRef} action={formAction} className="flex flex-col gap-4">
			<input type="hidden" name="clientId" value={clientId} />

			<Field data-invalid={dateError} className="sm:max-w-48">
				<FieldLabel htmlFor="noteDate">Date</FieldLabel>
				<Input
					id="noteDate"
					name="noteDate"
					type="date"
					defaultValue={today}
					disabled={pending}
					required
					aria-invalid={dateError}
					aria-describedby={dateError ? 'noteDate-error' : undefined}
				/>
				<FieldError
					id={dateError ? 'noteDate-error' : undefined}
					messages={state.errors?.noteDate}
				/>
			</Field>

			<Field data-invalid={contentError}>
				<FieldLabel htmlFor="content">Note</FieldLabel>
				<Textarea
					id="content"
					name="content"
					rows={4}
					disabled={pending}
					required
					aria-invalid={contentError}
					aria-describedby={contentError ? 'content-error' : undefined}
				/>
				<FieldError
					id={contentError ? 'content-error' : undefined}
					messages={state.errors?.content}
				/>
			</Field>

			<FormAlert message={state.message} />

			<Button type="submit" disabled={pending} className="self-end">
				{pending ? 'Adding...' : 'Add note'}
			</Button>
		</form>
	);
};
