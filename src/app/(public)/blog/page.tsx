import { BlogsList } from "@/components/blog/blog-list";
import { PageHeader } from "@/components/layout"
import { Loader } from "@/components/ui/loader"
import { getPosts } from "@/server/blog"
import { Suspense } from "react"

const Blogs = async () => {
    const blogArticles = await getPosts({ visibility: 'public' });

    return (
        <section className="flex flex-col gap-4">
            <h2 className="text-lg font-semibold">Blog Articles</h2>
            <BlogsList blogs={blogArticles} isTherapist={false} />
        </section>
    );
};


const BlogPage = () => (
    <>
        <PageHeader title="Blogs" />
        <Suspense fallback={<Loader />}>
            <Blogs />
        </Suspense>
    </>
);

export default BlogPage;