import { StatusBadge as UiStatusBadge } from '@/components/ui/status-badge';
import { type BlogStatus, statusLabels } from '@/lib/blog';

const statusStyles: Record<BlogStatus, string> = {
	draft: 'bg-accent text-accent-foreground',
	public: 'bg-primary/15 text-primary',
	private: 'bg-muted text-muted-foreground'
};

type StatusBadgeProps = {
	status: BlogStatus;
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
