import { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import type { ClientListItem } from '@/server/clients';

export type AccountFilter = 'account' | 'none';

export const columns: ColumnDef<ClientListItem>[] = [
	{
		accessorKey: 'name',
		header: 'Name',
		cell: ({ row }) => (
			<Link
				href={`/dashboard/clients/${row.original.id}`}
				className="font-medium after:absolute after:inset-0"
			>
				{row.original.name}
			</Link>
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
		filterFn: (row, columnId, value: AccountFilter) =>
			value === 'account'
				? row.getValue(columnId) !== null
				: row.getValue(columnId) === null,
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
