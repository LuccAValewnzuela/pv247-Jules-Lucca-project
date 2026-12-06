import { StatusBadge as UiStatusBadge } from '@/components/ui/status-badge';
import { type BookingStatus, statusLabels } from '@/lib/bookings';

const statusStyles: Record<BookingStatus, string> = {
	pending: 'bg-accent text-accent-foreground',
	confirmed: 'bg-primary/15 text-primary',
	completed: 'bg-muted text-muted-foreground',
	cancelled: 'bg-destructive/10 text-destructive line-through'
};

type StatusBadgeProps = {
	status: BookingStatus;
	className?: string;
};

export const StatusBadge = ({ status, className }: StatusBadgeProps) => (
	<UiStatusBadge
		status={status}
		labels={statusLabels}
		styles={statusStyles}
		className={className}
	/>
);
