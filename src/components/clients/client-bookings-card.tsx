import { StatusBadge } from '@/components/bookings';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from '@/components/ui/table';
import { formatPragueDateTime, formatPriceCents } from '@/lib/availability';
import { formatLabels } from '@/lib/bookings';
import type { ClientWithBookings } from '@/server/clients';

type ClientBookingsCardProps = {
	bookings: ClientWithBookings['bookings'];
};

export const ClientBookingsCard = ({ bookings }: ClientBookingsCardProps) => (
	<Card>
		<CardHeader>
			<CardTitle>Session history</CardTitle>
		</CardHeader>
		<CardContent>
			{bookings.length === 0 ? (
				<p className="text-muted-foreground text-sm">No bookings yet.</p>
			) : (
				<Table className="min-w-[640px] table-fixed">
					<TableHeader>
						<TableRow>
							<TableHead className="w-[30%]">Date</TableHead>
							<TableHead className="w-[26%]">Session type</TableHead>
							<TableHead className="w-[14%]">Format</TableHead>
							<TableHead className="w-[12%]">Price</TableHead>
							<TableHead className="w-[18%]">Status</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{bookings.map(booking => (
							<TableRow key={booking.id}>
								<TableCell>{formatPragueDateTime(booking.startsAt)}</TableCell>
								<TableCell className="truncate">
									{booking.sessionType.name}
								</TableCell>
								<TableCell>{formatLabels[booking.format]}</TableCell>
								<TableCell>{formatPriceCents(booking.priceCents)}</TableCell>
								<TableCell>
									<StatusBadge status={booking.status} />
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			)}
		</CardContent>
	</Card>
);
