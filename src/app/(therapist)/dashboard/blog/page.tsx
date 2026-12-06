import Link from 'next/link';
import { Suspense } from 'react';

import { BlogsList } from '@/components/blog/blog-list';
import { PageHeader } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Loader } from '@/components/ui/loader';
import { getPosts } from '@/server/blog';

const Blogs = async () => {
	const blogArticles = await getPosts({ visibility: 'therapist' });

	return (
		<section className="flex flex-col gap-4">
			<h2 className="text-lg font-semibold">Blog Articles</h2>
			<BlogsList blogs={blogArticles} isTherapist={true} />
		</section>
	);
};

const BlogPage = () => (
	<>
		<PageHeader title="Blog">
			<Button asChild>
				<Link href="/dashboard/blog/new">Write new article</Link>
			</Button>
		</PageHeader>
		<Suspense fallback={<Loader />}>
			<Blogs />
		</Suspense>
	</>
);

export default BlogPage;
