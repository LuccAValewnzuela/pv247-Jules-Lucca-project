import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { BlogItemDetail } from '@/components/blog/blog-detail';
import { PageHeader } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Loader } from '@/components/ui/loader';
import { getPostBySlug } from '@/server/blog';

type BlogDetailPageProps = {
	params: Promise<{ slug: string }>;
};

export const generateMetadata = async ({
	params
}: BlogDetailPageProps): Promise<Metadata> => {
	const { slug } = await params;
	const blogArticle = await getPostBySlug(slug);

	if (!blogArticle) return { title: 'Article not found' };

	return {
		title: blogArticle.title,
		description: blogArticle.excerpt ?? undefined
	};
};

const BlogDetail = async ({ params }: BlogDetailPageProps) => {
	const { slug } = await params;

	const blogArticle = await getPostBySlug(slug);
	if (!blogArticle) {
		notFound();
	}

	return <BlogItemDetail blog={blogArticle} />;
};

const BlogDetailPage = ({ params }: BlogDetailPageProps) => (
	<>
		<PageHeader title="Blog">
			<Button asChild variant="outline">
				<Link href="/blog">Back to blog</Link>
			</Button>
		</PageHeader>
		<Suspense fallback={<Loader />}>
			<BlogDetail params={params} />
		</Suspense>
	</>
);

export default BlogDetailPage;
