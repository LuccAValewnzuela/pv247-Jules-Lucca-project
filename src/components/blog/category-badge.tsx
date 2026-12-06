import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/cn';

const categoryPalette = [
	'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
	'bg-amber-500/15 text-amber-700 dark:text-amber-400',
	'bg-sky-500/15 text-sky-700 dark:text-sky-400',
	'bg-rose-500/15 text-rose-700 dark:text-rose-400',
	'bg-violet-500/15 text-violet-700 dark:text-violet-400',
	'bg-teal-500/15 text-teal-700 dark:text-teal-400',
	'bg-orange-500/15 text-orange-700 dark:text-orange-400',
	'bg-indigo-500/15 text-indigo-700 dark:text-indigo-400'
];

const hashSlug = (value: string) =>
	[...value].reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0, 0);

const categoryColor = (slug: string) =>
	categoryPalette[hashSlug(slug) % categoryPalette.length];

type CategoryBadgeProps = {
	name: string;
	slug: string;
	className?: string;
};

export const CategoryBadge = ({
	name,
	slug,
	className
}: CategoryBadgeProps) => (
	<Badge variant="secondary" className={cn(categoryColor(slug), className)}>
		{name}
	</Badge>
);
