import { ColumnDef } from '@tanstack/react-table';

import { Badge } from '@/components/ui/badge';
import { SessionType } from '@/db/schema';
import { formatPriceCents } from '@/lib/availability';

import { SessionTypeActions } from './session-type-actions';

export const columns: ColumnDef<SessionType>[] = [
	{
		accessorKey: 'name',
		header: 'Name',
		cell: ({ getValue }) => (
			<span className="font-medium">{getValue<string>()}</span>
		)
	},
	{
		accessorKey: 'durationMinutes',
		header: 'Duration',
		cell: ({ getValue }) => `${getValue<number>()} min`
	},
	{
		accessorKey: 'description',
		header: 'Description',
		cell: ({ getValue }) => (
			<span className="text-muted-foreground line-clamp-2 whitespace-normal">
				{getValue<string>() || '—'}
			</span>
		)
	},
	{
		accessorKey: 'priceCents',
		header: 'Price',
		cell: ({ getValue }) => formatPriceCents(getValue<number>())
	},
	{
		accessorKey: 'isActive',
		header: 'Status',
		cell: ({ getValue }) =>
			getValue<boolean>() ? (
				<Badge className="bg-primary/15 text-primary">Active</Badge>
			) : (
				<Badge variant="secondary" className="bg-muted text-muted-foreground">
					Inactive
				</Badge>
			)
	},
	{
		id: 'actions',
		header: () => <span className="sr-only">Actions</span>,
		cell: ({ row }) => (
			<div className="flex justify-end">
				<SessionTypeActions sessionType={row.original} />
			</div>
		)
	}
];
