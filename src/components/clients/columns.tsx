import { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import type { ClientListItem } from '@/server/clients';

export type AccountFilter = 'account' | 'none';

export const columns: ColumnDef<ClientListItem>[] = [
	{
		accessorKey: 'name',
		size: 200,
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
		size: 260,
		header: 'Email'
	},
	{
		accessorKey: 'phone',
		size: 150,
		header: 'Phone',
		cell: ({ getValue }) => getValue<string | null>() ?? '—'
	},
	{
		accessorKey: 'userId',
		size: 130,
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
		size: 100,
		header: 'Bookings',
		enableGlobalFilter: false
	}
];
