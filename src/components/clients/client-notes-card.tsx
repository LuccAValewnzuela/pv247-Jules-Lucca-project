import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { formatPragueDate } from '@/lib/availability';
import type { ClientDetail } from '@/server/clients';

import { ClientNoteForm } from './client-note-form';

type ClientNotesCardProps = {
	clientId: string;
	notes: ClientDetail['notes'];
	today: string;
};

export const ClientNotesCard = ({
	clientId,
	notes,
	today
}: ClientNotesCardProps) => (
	<Card>
		<CardHeader>
			<CardTitle>Private notes</CardTitle>
		</CardHeader>
		<CardContent className="flex flex-col gap-6">
			<ClientNoteForm clientId={clientId} today={today} />
			<Separator />
			{notes.length === 0 ? (
				<p className="text-muted-foreground text-sm">No notes yet.</p>
			) : (
				<ul className="flex flex-col gap-4">
					{notes.map(note => (
						<li key={note.id} className="rounded-lg border p-4">
							<p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
								{formatPragueDate(note.noteDate)}
							</p>
							<p className="mt-2 text-sm whitespace-pre-wrap">{note.content}</p>
						</li>
					))}
				</ul>
			)}
		</CardContent>
	</Card>
);
