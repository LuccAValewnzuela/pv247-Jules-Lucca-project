import { StatusBadge } from '@/components/bookings';
import {
	formatDuration,
	formatPriceCents,
	formatPragueDate,
	formatTimeRange
} from '@/lib/availability';
import { formatLabels } from '@/lib/bookings';
import type {
	AvailabilityBlockWithBookings,
	BookedSession
} from '@/server/availability';

import { CancelBlockButton } from './cancel-block-button';

const BookedSessionRow = ({ booking }: { booking: BookedSession }) => (
	<li className="border-border bg-card rounded-md border p-3">
		<div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
			<span className="font-medium">{booking.client.name}</span>
			<span>{booking.sessionType.name}</span>
			<span className="text-muted-foreground">
				{formatDuration(booking.startsAt, booking.endsAt)}
			</span>
			<span className="font-medium">
				{formatPriceCents(booking.priceCents)}
			</span>
			<StatusBadge status={booking.status} />
			<span className="text-muted-foreground">
				{formatLabels[booking.format]}
			</span>
		</div>
	</li>
);

type AvailabilityListItemProps = {
	block: AvailabilityBlockWithBookings;
};

export const AvailabilityListItem = ({ block }: AvailabilityListItemProps) => (
	<li className="border-border rounded-lg border p-4">
		<div className="grid gap-4 sm:grid-cols-[minmax(9rem,auto)_1fr_auto] sm:items-start">
			<div>
				<p className="font-medium">{formatPragueDate(block.startsAt)}</p>
				<p className="text-muted-foreground text-sm">
					{formatTimeRange(block.startsAt, block.endsAt)}
				</p>
			</div>

			<div className="min-w-0">
				{block.bookings.length === 0 ? (
					<p className="border-border text-muted-foreground rounded-md border border-dashed p-3 text-sm">
						Free slot
					</p>
				) : (
					<ul className="flex flex-col gap-2">
						{block.bookings.map(booking => (
							<BookedSessionRow key={booking.id} booking={booking} />
						))}
					</ul>
				)}
			</div>

			<div className="sm:justify-self-end">
				<CancelBlockButton blockId={block.id} />
			</div>
		</div>
	</li>
);
