import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import type { ClientDetail } from '@/server/clients';

import { ClientNoteForm } from './client-note-form';
import { ClientNoteItem } from './client-note-item';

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
			<ClientNoteForm clientId={clientId} defaultDate={today} />
			<Separator />
			{notes.length === 0 ? (
				<p className="text-muted-foreground text-sm">No notes yet.</p>
			) : (
				<ul className="flex flex-col gap-4">
					{notes.map(note => (
						<ClientNoteItem key={note.id} note={note} />
					))}
				</ul>
			)}
		</CardContent>
	</Card>
);
