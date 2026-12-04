'use client';

import { useActionState, useState } from 'react';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/field-error';
import { initialClientNoteActionState } from '@/lib/client-notes';
import { deleteClientNote } from '@/server/client-note-actions';

type DeleteNoteButtonProps = {
	noteId: string;
};

export const DeleteNoteButton = ({ noteId }: DeleteNoteButtonProps) => {
	const [confirming, setConfirming] = useState(false);
	const [state, formAction, pending] = useActionState(
		deleteClientNote,
		initialClientNoteActionState
	);

	if (!confirming) {
		return (
			<Button
				type="button"
				variant="ghost"
				size="sm"
				onClick={() => setConfirming(true)}
			>
				Delete
			</Button>
		);
	}

	return (
		<form action={formAction} className="flex items-center gap-2">
			<input type="hidden" name="noteId" value={noteId} />
			<FormAlert message={state.message} className="text-xs" />
			<Button
				type="button"
				variant="ghost"
				size="sm"
				disabled={pending}
				onClick={() => setConfirming(false)}
			>
				Keep
			</Button>
			<Button type="submit" variant="destructive" size="sm" disabled={pending}>
				{pending ? 'Deleting...' : 'Confirm delete'}
			</Button>
		</form>
	);
};
