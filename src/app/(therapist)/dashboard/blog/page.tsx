import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { requireTherapist } from '@/auth/session';
import { BlogFilters } from '@/components/blog/blog-filters';
import { BlogsList } from '@/components/blog/blog-list';
import { PageHeader } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Loader } from '@/components/ui/loader';
import { parseBlogFilters } from '@/lib/blog';
import { getCategories, getPosts } from '@/server/blog';

export const metadata: Metadata = { title: 'Blog articles' };

type BlogsProps = Pick<PageProps<'/dashboard/blog'>, 'searchParams'>;

const Blogs = async ({ searchParams }: BlogsProps) => {
	await requireTherapist('/dashboard/blog');

	const filters = parseBlogFilters(await searchParams);
	const [categories, blogArticles] = await Promise.all([
		getCategories(),
		getPosts({
			visibility: 'therapist',
			search: filters.q,
			categorySlug: filters.category,
			status: filters.status
		})
	]);

	const isFiltered = Boolean(filters.q || filters.category || filters.status);

	return (
		<section className="flex flex-col gap-4">
			<h2 className="text-lg font-semibold">Blog Articles</h2>
			<BlogFilters categories={categories} showStatus />
			<BlogsList
				blogs={blogArticles}
				isTherapist={true}
				isFiltered={isFiltered}
			/>
		</section>
	);
};

const BlogPage = ({ searchParams }: PageProps<'/dashboard/blog'>) => (
	<>
		<PageHeader title="Blog">
			<Button asChild>
				<Link href="/dashboard/blog/new">Write new article</Link>
			</Button>
		</PageHeader>
		<Suspense fallback={<Loader />}>
			<Blogs searchParams={searchParams} />
		</Suspense>
	</>
);

export default BlogPage;
