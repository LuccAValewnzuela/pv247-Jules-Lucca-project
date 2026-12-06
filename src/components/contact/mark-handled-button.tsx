'use client';

import { useActionState } from 'react';

import { Button } from '@/components/ui/button';
import { FormAlert } from '@/components/ui/field-error';
import { initialContactActionState } from '@/lib/contact';
import { markMessageHandled } from '@/server/contact-actions';

type MarkHandledButtonProps = {
	messageId: string;
};

export const MarkHandledButton = ({ messageId }: MarkHandledButtonProps) => {
	const [state, formAction, pending] = useActionState(
		markMessageHandled,
		initialContactActionState
	);

	return (
		<form action={formAction} className="flex items-center gap-2">
			<input type="hidden" name="id" value={messageId} />
			<FormAlert message={state.message} className="text-xs" />
			<Button type="submit" variant="outline" size="sm" disabled={pending}>
				{pending ? 'Saving...' : 'Mark as handled'}
			</Button>
		</form>
	);
};
