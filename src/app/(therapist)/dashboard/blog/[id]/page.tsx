import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { requireTherapist } from '@/auth/session';
import { BlogPostForm } from '@/components/blog/blog-post-form';
import { PageHeader } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Loader } from '@/components/ui/loader';
import { getCategories, getPostById } from '@/server/blog';

export const metadata: Metadata = { title: 'Edit article' };

type UpdateBlogPostProps = Pick<PageProps<'/dashboard/blog/[id]'>, 'params'>;

const UpdateBlogPost = async ({ params }: UpdateBlogPostProps) => {
	await requireTherapist('/dashboard/blog');

	const { id } = await params;
	const blogPost = await getPostById(id);
	const categories = await getCategories();

	if (!blogPost) notFound();

	return <BlogPostForm categories={categories} blog={blogPost} />;
};

const UpdateBlogPostPage = ({ params }: UpdateBlogPostProps) => (
	<>
		<PageHeader title="Edit article">
			<Button asChild variant="outline">
				<Link href="/dashboard/blog">Back to blog</Link>
			</Button>
		</PageHeader>
		<Suspense fallback={<Loader />}>
			<UpdateBlogPost params={params} />
		</Suspense>
	</>
);

export default UpdateBlogPostPage;
