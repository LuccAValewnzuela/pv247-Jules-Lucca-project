import { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';

import type { ClientListItem } from '@/server/clients';

import { AccountBadge } from './account-badge';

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
		accessorKey: 'hasAccount',
		size: 130,
		header: 'Account',
		enableGlobalFilter: false,
		filterFn: (row, columnId, value: AccountFilter) =>
			row.getValue(columnId) === (value === 'account'),
		cell: ({ getValue }) => <AccountBadge hasAccount={getValue<boolean>()} />
	},
	{
		accessorKey: 'bookingCount',
		size: 100,
		header: 'Bookings',
		enableGlobalFilter: false
	}
];
