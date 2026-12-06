import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { requireTherapist } from '@/auth/session';
import { BlogPostForm } from '@/components/blog/blog-post-form';
import { PageHeader } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Loader } from '@/components/ui/loader';
import { getCategories } from '@/server/blog';

export const metadata: Metadata = { title: 'New article' };

const NewArticle = async () => {
	await requireTherapist('/dashboard/blog/new');

	const categories = await getCategories();

	return <BlogPostForm categories={categories} />;
};

const NewArticlePage = () => (
	<>
		<PageHeader title="New article">
			<Button asChild variant="outline">
				<Link href="/dashboard/blog">Back to blog</Link>
			</Button>
		</PageHeader>
		<Suspense fallback={<Loader />}>
			<NewArticle />
		</Suspense>
	</>
);

export default NewArticlePage;
