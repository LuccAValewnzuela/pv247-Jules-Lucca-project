import { Badge } from '@/components/ui/badge';
import { type BookingStatus, statusLabels } from '@/lib/bookings';
import { cn } from '@/lib/cn';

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
	<Badge variant="secondary" className={cn(statusStyles[status], className)}>
		{statusLabels[status]}
	</Badge>
);
