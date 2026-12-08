import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { getSession, isTherapist } from '@/auth/session';
import { BlogFilters } from '@/components/blog/blog-filters';
import { BlogsList } from '@/components/blog/blog-list';
import { PageHeader } from '@/components/layout';
import { Loader } from '@/components/ui/loader';
import { parseBlogFilters } from '@/lib/blog';
import { getCategories, getPosts } from '@/server/blog';

export const metadata: Metadata = {
	title: 'Blog',
	description: 'Articles written by the therapist.'
};

type BlogsProps = Pick<PageProps<'/blog'>, 'searchParams'>;

const Blogs = async ({ searchParams }: BlogsProps) => {
	const session = await getSession();
	if (isTherapist(session)) redirect('/dashboard/blog');

	const filters = parseBlogFilters(await searchParams);
	const [categories, blogArticles] = await Promise.all([
		getCategories(),
		getPosts({
			visibility: 'public',
			search: filters.q,
			categorySlug: filters.category
		})
	]);

	const isFiltered = Boolean(filters.q || filters.category);

	return (
		<section className="flex flex-col gap-4">
			<div className="flex flex-col gap-2">
				<h2 className="text-lg font-semibold">Blog Articles</h2>
				<p className="text-muted-foreground">
					Check the last articles written by the therapist.
				</p>
			</div>
			<BlogFilters categories={categories} />
			<BlogsList
				blogs={blogArticles}
				isTherapist={false}
				isFiltered={isFiltered}
			/>
		</section>
	);
};

const BlogPage = ({ searchParams }: PageProps<'/blog'>) => (
	<>
		<PageHeader title="Blog" />
		<Suspense fallback={<Loader />}>
			<Blogs searchParams={searchParams} />
		</Suspense>
	</>
);

export default BlogPage;
