import { BlogCategory, BlogPost } from '@/db/schema';
import { formatPragueDate } from '@/lib/availability';

import { CategoryBadge } from './category-badge';

type BlogItemDetailProps = {
	blog: BlogPost & { category: BlogCategory };
};

export const BlogItemDetail = ({ blog }: BlogItemDetailProps) => (
	<article className="flex flex-col gap-5">
		<div className="flex flex-row items-start justify-between gap-4">
			<h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
				{blog.title}
			</h1>
			<CategoryBadge
				name={blog.category.name}
				slug={blog.category.slug}
				className="h-7 px-3 text-sm"
			/>
		</div>

		{blog.publishedAt && (
			<p className="text-muted-foreground shrink-0 text-sm whitespace-nowrap">
				{formatPragueDate(blog.publishedAt)}
			</p>
		)}


		<div className="text-base leading-relaxed whitespace-pre-line">
			{blog.content}
		</div>
	</article>
);
