'use client';

import { useActionState, useEffect, useId, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { FieldError, FormAlert } from '@/components/ui/field-error';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { ClientNote } from '@/db/schema';
import { initialClientNoteActionState } from '@/lib/client-notes';
import {
	createClientNote,
	updateClientNote
} from '@/server/client-note-actions';

type ClientNoteFormProps = {
	clientId: string;
	defaultDate: string;
	note?: Pick<ClientNote, 'id' | 'content'>;
	onSuccess?: () => void;
};

export const ClientNoteForm = ({
	clientId,
	defaultDate,
	note,
	onSuccess
}: ClientNoteFormProps) => {
	const action = note ? updateClientNote : createClientNote;
	const [state, formAction, pending] = useActionState(
		action,
		initialClientNoteActionState
	);
	const formRef = useRef<HTMLFormElement>(null);
	const id = useId();

	useEffect(() => {
		if (!state.success) return;
		formRef.current?.reset();
		onSuccess?.();
	}, [state, onSuccess]);

	const dateId = `${id}-date`;
	const contentId = `${id}-content`;
	const dateError = Boolean(state.errors?.noteDate?.length);
	const contentError = Boolean(state.errors?.content?.length);

	return (
		<form ref={formRef} action={formAction} className="flex flex-col gap-4">
			{note ? (
				<input type="hidden" name="noteId" value={note.id} />
			) : (
				<input type="hidden" name="clientId" value={clientId} />
			)}

			<Field data-invalid={dateError} className="sm:max-w-48">
				<FieldLabel htmlFor={dateId}>Date</FieldLabel>
				<Input
					id={dateId}
					name="noteDate"
					type="date"
					defaultValue={defaultDate}
					disabled={pending}
					required
					aria-invalid={dateError}
					aria-describedby={dateError ? `${dateId}-error` : undefined}
				/>
				<FieldError
					id={dateError ? `${dateId}-error` : undefined}
					messages={state.errors?.noteDate}
				/>
			</Field>

			<Field data-invalid={contentError}>
				<FieldLabel htmlFor={contentId}>Note</FieldLabel>
				<Textarea
					id={contentId}
					name="content"
					rows={4}
					defaultValue={note?.content}
					disabled={pending}
					required
					aria-invalid={contentError}
					aria-describedby={contentError ? `${contentId}-error` : undefined}
				/>
				<FieldError
					id={contentError ? `${contentId}-error` : undefined}
					messages={state.errors?.content}
				/>
			</Field>

			<FormAlert message={state.message} />

			<Button type="submit" disabled={pending} className="self-end">
				{pending ? 'Saving...' : note ? 'Save changes' : 'Add note'}
			</Button>
		</form>
	);
};
