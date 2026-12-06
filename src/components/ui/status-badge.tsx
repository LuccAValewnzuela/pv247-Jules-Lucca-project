import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/cn';

type StatusBadgeProps<Status extends string> = {
	status: Status;
	labels: Record<Status, string>;
	styles: Record<Status, string>;
	className?: string;
};

export const StatusBadge = <Status extends string>({
	status,
	labels,
	styles,
	className
}: StatusBadgeProps<Status>) => (
	<Badge variant="secondary" className={cn(styles[status], className)}>
		{labels[status]}
	</Badge>
);
