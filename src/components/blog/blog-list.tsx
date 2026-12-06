import { BlogListItem, type BlogListItemData } from './blog-list-item';

type BlogsListProps = {
	blogs: BlogListItemData[];
	isTherapist: boolean;
	isFiltered?: boolean;
};

export const BlogsList = ({
	blogs,
	isTherapist,
	isFiltered = false
}: BlogsListProps) => {
	if (blogs.length === 0) {
		return (
			<p className="text-muted-foreground rounded-xl border border-dashed p-6 text-center text-sm">
				{isFiltered
					? 'No articles match your filters.'
					: 'No blog articles published yet.'}
			</p>
		);
	}
	return (
		<ul className="flex flex-col gap-3">
			{blogs.map(blog => (
				<BlogListItem key={blog.id} blog={blog} isTherapist={isTherapist} />
			))}
		</ul>
	);
};
