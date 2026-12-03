import { ColumnDef } from '@tanstack/react-table';

import { Badge } from '@/components/ui/badge';
import type { ClientListItem } from '@/server/clients';

export const columns: ColumnDef<ClientListItem>[] = [
	{
		accessorKey: 'name',
		header: 'Name',
		cell: ({ getValue }) => (
			<span className="font-medium">{getValue<string>()}</span>
		)
	},
	{
		accessorKey: 'email',
		header: 'Email'
	},
	{
		accessorKey: 'phone',
		header: 'Phone',
		cell: ({ getValue }) => getValue<string | null>() ?? '—'
	},
	{
		accessorKey: 'userId',
		header: 'Account',
		enableGlobalFilter: false,
		cell: ({ getValue }) =>
			getValue<string | null>() ? (
				<Badge className="bg-primary/15 text-primary">Google</Badge>
			) : (
				<Badge variant="secondary" className="bg-muted text-muted-foreground">
					No account
				</Badge>
			)
	},
	{
		accessorKey: 'bookingCount',
		header: 'Bookings',
		enableGlobalFilter: false
	}
];
