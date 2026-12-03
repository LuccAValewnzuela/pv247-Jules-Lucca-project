import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatPragueDate } from '@/lib/availability';
import type { ClientWithBookings } from '@/server/clients';

type ClientContactCardProps = {
	client: ClientWithBookings;
};

export const ClientContactCard = ({ client }: ClientContactCardProps) => (
	<Card>
		<CardHeader>
			<CardTitle>Contact</CardTitle>
		</CardHeader>
		<CardContent>
			<dl className="grid gap-3 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-6">
				<dt className="text-muted-foreground">Email</dt>
				<dd>
					<a href={`mailto:${client.email}`} className="underline">
						{client.email}
					</a>
				</dd>
				<dt className="text-muted-foreground">Phone</dt>
				<dd>
					{client.phone ? (
						<a href={`tel:${client.phone}`} className="underline">
							{client.phone}
						</a>
					) : (
						'—'
					)}
				</dd>
				<dt className="text-muted-foreground">Account</dt>
				<dd>
					{client.userId ? (
						<Badge className="bg-primary/15 text-primary">Google</Badge>
					) : (
						<Badge
							variant="secondary"
							className="bg-muted text-muted-foreground"
						>
							No account
						</Badge>
					)}
				</dd>
				<dt className="text-muted-foreground">Client since</dt>
				<dd>{formatPragueDate(client.createdAt)}</dd>
			</dl>
		</CardContent>
	</Card>
);
