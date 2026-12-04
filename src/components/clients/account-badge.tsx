import { Badge } from '@/components/ui/badge';

type AccountBadgeProps = {
	hasAccount: boolean;
};

export const AccountBadge = ({ hasAccount }: AccountBadgeProps) =>
	hasAccount ? (
		<Badge className="bg-primary/15 text-primary">Google</Badge>
	) : (
		<Badge variant="secondary" className="bg-muted text-muted-foreground">
			No account
		</Badge>
	);
