'use client';

import {
	flexRender,
	getCoreRowModel,
	getFilteredRowModel,
	useReactTable
} from '@tanstack/react-table';
import { useState } from 'react';

import { Input } from '@/components/ui/input';
import {
	NativeSelect,
	NativeSelectOption
} from '@/components/ui/native-select';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from '@/components/ui/table';
import type { ClientListItem } from '@/server/clients';

import { type AccountFilter, columns } from './columns';

type ClientsTableProps = {
	clients: ClientListItem[];
};

export const ClientsTable = ({ clients }: ClientsTableProps) => {
	const [search, setSearch] = useState('');

	const table = useReactTable({
		columns,
		data: clients,
		state: { globalFilter: search },
		onGlobalFilterChange: setSearch,
		getColumnCanGlobalFilter: () => true,
		getCoreRowModel: getCoreRowModel(),
		getFilteredRowModel: getFilteredRowModel()
	});

	const rows = table.getRowModel().rows;
	const accountColumn = table.getColumn('hasAccount');

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-col gap-2 sm:flex-row">
				<Input
					type="search"
					aria-label="Search clients"
					placeholder="Search by name, email or phone"
					value={search}
					onChange={e => setSearch(e.target.value)}
					className="sm:max-w-sm"
				/>
				<NativeSelect
					aria-label="Filter by account"
					value={(accountColumn?.getFilterValue() as AccountFilter) ?? ''}
					onChange={e =>
						accountColumn?.setFilterValue(e.target.value || undefined)
					}
					className="sm:w-44"
				>
					<NativeSelectOption value="">All clients</NativeSelectOption>
					<NativeSelectOption value="account">With account</NativeSelectOption>
					<NativeSelectOption value="none">Without account</NativeSelectOption>
				</NativeSelect>
			</div>
			<div className="overflow-hidden rounded-lg border">
				<Table
					className="table-fixed"
					style={{ minWidth: table.getTotalSize() }}
				>
					<TableHeader>
						{table.getHeaderGroups().map(headerGroup => (
							<TableRow key={headerGroup.id}>
								{headerGroup.headers.map(header => (
									<TableHead
										key={header.id}
										style={{ width: header.getSize() }}
									>
										{flexRender(
											header.column.columnDef.header,
											header.getContext()
										)}
									</TableHead>
								))}
							</TableRow>
						))}
					</TableHeader>
					<TableBody>
						{rows.length === 0 ? (
							<TableRow>
								<TableCell
									colSpan={columns.length}
									className="text-muted-foreground py-8 text-center"
								>
									{clients.length === 0
										? 'No clients yet.'
										: 'No clients found.'}
								</TableCell>
							</TableRow>
						) : (
							rows.map(row => (
								<TableRow key={row.id} className="relative">
									{row.getVisibleCells().map(cell => (
										<TableCell key={cell.id} className="truncate">
											{flexRender(
												cell.column.columnDef.cell,
												cell.getContext()
											)}
										</TableCell>
									))}
								</TableRow>
							))
						)}
					</TableBody>
				</Table>
			</div>
		</div>
	);
};
