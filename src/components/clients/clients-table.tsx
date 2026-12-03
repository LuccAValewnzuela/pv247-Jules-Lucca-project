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
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from '@/components/ui/table';
import type { ClientListItem } from '@/server/clients';

import { columns } from './columns';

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
		getCoreRowModel: getCoreRowModel(),
		getFilteredRowModel: getFilteredRowModel()
	});

	const rows = table.getRowModel().rows;

	return (
		<div className="flex flex-col gap-4">
			<Input
				type="search"
				aria-label="Search clients"
				placeholder="Search by name, email or phone"
				value={search}
				onChange={e => setSearch(e.target.value)}
				className="max-w-sm"
			/>
			<div className="rounded-lg border">
				<Table>
					<TableHeader>
						{table.getHeaderGroups().map(headerGroup => (
							<TableRow key={headerGroup.id}>
								{headerGroup.headers.map(header => (
									<TableHead key={header.id}>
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
								<TableRow key={row.id}>
									{row.getVisibleCells().map(cell => (
										<TableCell key={cell.id}>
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
