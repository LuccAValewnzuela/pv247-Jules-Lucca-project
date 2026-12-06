import { BlogPost } from '@/db/schema';
import { formatPragueDate } from '@/lib/availability';
import { getBlogStatus } from '@/lib/blog';

import { CategoryBadge } from './category-badge';
import { StatusBadge } from './status-badge';
import { Button } from '../ui/button';
import Link from 'next/link';
import { MoveRight, SquarePen } from 'lucide-react';

export type BlogListItemData = Omit<BlogPost, 'content'> & {
	categoryName: string;
	categorySlug: string;
};

type BlogListItemProps = {
	blog: BlogListItemData;
	isTherapist: boolean;
};

export const BlogListItem = ({ blog, isTherapist }: BlogListItemProps) => (
	<li className="bg-card rounded-xl border p-4">
		<div className="flex flex-col gap-5">
			<div className="flex flex-row justify-between">
				<div className="flex flex-col gap-2">
					<p className="text-lg font-semibold">{blog.title}</p>
					{blog.publishedAt && (
						<p className="text-muted-foreground">
							{formatPragueDate(blog.updatedAt) ??
								formatPragueDate(blog.createdAt)}
						</p>
					)}
				</div>

				<div className="flex flex-row gap-2">
					<CategoryBadge name={blog.categoryName} slug={blog.categorySlug} />
					<StatusBadge status={getBlogStatus(blog)} />
				</div>
			</div>

			<p className="text-md">{blog.excerpt}</p>

			<div className='flex flex-row justify-end'>
				{isTherapist && (
					<Button asChild variant="outline">
						<Link href={`/dashboard`} >
							<SquarePen />
							Edit article
						</Link>
					</Button>
				)}

				<Button asChild variant="default" >
					<Link href={`/`}>
						<MoveRight />
						Read article
					</Link>
				</Button>
			</div>
		</div>
	</li>
);
