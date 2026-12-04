'use client';

import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle
} from '@/components/ui/dialog';
import type { ClientNote } from '@/db/schema';
import { formatPragueDate } from '@/lib/availability';
import { toPragueDateKey } from '@/lib/bookings';

import { ClientNoteForm } from './client-note-form';
import { DeleteNoteButton } from './delete-note-button';

type ClientNoteItemProps = {
	note: ClientNote;
};

export const ClientNoteItem = ({ note }: ClientNoteItemProps) => {
	const [editing, setEditing] = useState(false);
	const date = formatPragueDate(note.noteDate);

	return (
		<li className="rounded-lg border p-4">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
					{date}
				</p>
				<div className="flex items-center gap-1">
					<Button
						type="button"
						variant="ghost"
						size="sm"
						aria-label={`Edit note from ${date}`}
						onClick={() => setEditing(true)}
					>
						Edit
					</Button>
					<DeleteNoteButton noteId={note.id} date={date} />
				</div>
			</div>
			<p className="mt-2 text-sm whitespace-pre-wrap">{note.content}</p>

			<Dialog open={editing} onOpenChange={setEditing}>
				<DialogContent className="sm:max-w-lg">
					<DialogHeader>
						<DialogTitle>Edit note</DialogTitle>
					</DialogHeader>
					<ClientNoteForm
						clientId={note.clientId}
						defaultDate={toPragueDateKey(note.noteDate)}
						note={note}
						onSuccess={() => setEditing(false)}
					/>
				</DialogContent>
			</Dialog>
		</li>
	);
};
