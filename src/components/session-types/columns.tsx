import { ColumnDef } from '@tanstack/react-table';

import { SessionType } from '@/db/schema';

import { SessionTypeActions } from './session-type-actions';

const priceFormatter = new Intl.NumberFormat('en-GB', {
	currency: 'EUR',
	style: 'currency'
});

export const columns: ColumnDef<SessionType>[] = [
	{
		accessorKey: 'name',
		header: 'NAME'
	},
	{
		accessorKey: 'durationMinutes',
		header: 'DURATION',
		cell: ({ getValue }) => <span>{getValue<number>()} min</span>
	},
	{
		accessorKey: 'description',
		header: 'DESCRIPTION'
	},
	{
		accessorKey: 'priceCents',
		header: 'PRICE',
		cell: ({ getValue }) => priceFormatter.format(getValue<number>() / 100)
	},
	{
		accessorKey: 'isActive',
		header: 'ACTIVE',
		cell: ({ getValue }) => {
			const active = getValue<boolean>();

			return (
				<span
					className={
						active
							? 'bg-secondary text-secondary-foreground rounded-full px-2 py-0.5 text-xs font-medium'
							: 'bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs font-medium'
					}
				>
					{active ? 'Active' : 'Inactive'}
				</span>
			);
		}
	},
	{
		id: 'actions',
		header: 'ACTIONS',
		cell: ({ row }) => <SessionTypeActions sessionType={row.original} />
	}
];
