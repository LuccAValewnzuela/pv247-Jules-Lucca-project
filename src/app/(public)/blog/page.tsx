import { getSession, isTherapist } from "@/auth/session";
import { BlogsList } from "@/components/blog/blog-list";
import { PageHeader } from "@/components/layout"
import { Loader } from "@/components/ui/loader"
import { getPosts } from "@/server/blog"
import { redirect } from "next/navigation";
import { Suspense } from "react"

const Blogs = async () => {
    const session = await getSession();
    if(isTherapist(session)) redirect('/dashboard/blog');

    const blogArticles = await getPosts({ visibility: 'public' });

    return (
        <section className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
                <h2 className="text-lg font-semibold">Blog Articles</h2>
                <p className="text-muted-foreground">Check the last articles written by the therapist.</p>
            </div>
            <BlogsList blogs={blogArticles} isTherapist={false} />
        </section>
    );
};


const BlogPage = () => (
    <>
        <PageHeader title="Blog" />
        <Suspense fallback={<Loader />}>
            <Blogs />
        </Suspense>
    </>
);

export default BlogPage;