'use client';

import { X } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
	NativeSelect,
	NativeSelectOption
} from '@/components/ui/native-select';
import type { BlogCategory } from '@/db/schema';
import { blogStatusValues, statusLabels } from '@/lib/blog';

type BlogFiltersProps = {
	categories: BlogCategory[];
	showStatus?: boolean;
};

const SEARCH_DEBOUNCE_MS = 300;

export const BlogFilters = ({
	categories,
	showStatus = false
}: BlogFiltersProps) => {
	const router = useRouter();
	const pathname = usePathname();
	const searchParams = useSearchParams();

	const currentQuery = searchParams.get('q') ?? '';
	const category = searchParams.get('category') ?? '';
	const status = searchParams.get('status') ?? '';

	const [query, setQuery] = useState(currentQuery);
	const [syncedQuery, setSyncedQuery] = useState(currentQuery);

	if (currentQuery !== syncedQuery) {
		setSyncedQuery(currentQuery);
		setQuery(currentQuery);
	}

	const updateParam = useCallback(
		(key: string, value: string) => {
			const params = new URLSearchParams(searchParams.toString());
			if (value) params.set(key, value);
			else params.delete(key);

			const queryString = params.toString();
			router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
				scroll: false
			});
		},
		[pathname, router, searchParams]
	);

	useEffect(() => {
		if (query === currentQuery) return;

		const timer = setTimeout(() => updateParam('q', query), SEARCH_DEBOUNCE_MS);
		return () => clearTimeout(timer);
	}, [query, currentQuery, updateParam]);

	const clearFilters = () => {
		setQuery('');
		const params = new URLSearchParams(searchParams.toString());
		params.delete('q');
		params.delete('category');
		params.delete('status');

		const queryString = params.toString();
		router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
			scroll: false
		});
	};

	const hasFilters = query !== '' || category !== '' || status !== '';

	return (
		<div className="flex flex-col gap-2 sm:flex-row">
			<Input
				type="search"
				aria-label="Search articles"
				placeholder="Search by title or excerpt"
				value={query}
				onChange={event => setQuery(event.target.value)}
				className="sm:max-w-sm"
			/>

			<NativeSelect
				aria-label="Filter by category"
				value={category}
				onChange={event => updateParam('category', event.target.value)}
				className="sm:w-48"
			>
				<NativeSelectOption value="">All categories</NativeSelectOption>
				{categories.map(category => (
					<NativeSelectOption key={category.id} value={category.slug}>
						{category.name}
					</NativeSelectOption>
				))}
			</NativeSelect>

			{showStatus && (
				<NativeSelect
					aria-label="Filter by status"
					value={status}
					onChange={event => updateParam('status', event.target.value)}
					className="sm:w-40"
				>
					<NativeSelectOption value="">All statuses</NativeSelectOption>
					{blogStatusValues.map(value => (
						<NativeSelectOption key={value} value={value}>
							{statusLabels[value]}
						</NativeSelectOption>
					))}
				</NativeSelect>
			)}

			{hasFilters && (
				<Button type="button" variant="ghost" onClick={clearFilters}>
					<X />
					Clear
				</Button>
			)}
		</div>
	);
};
