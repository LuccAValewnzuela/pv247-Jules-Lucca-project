import z from 'zod';

import type { BlogCategory } from '@/db/schema';

export type BlogStatus = 'draft' | 'private' | 'public';
export const blogStatusValues = ['draft', 'private', 'public'] as const;
export const blogStatusFilterSchema = z.enum(blogStatusValues);
export const statusLabels: Record<BlogStatus, string> = {
	draft: 'Draft',
	private: 'Private',
	public: 'Public'
};

export const getBlogStatus = (post: {
	publishedAt: Date | null;
	isPublic: boolean;
}): BlogStatus => {
	if (!post.publishedAt) return 'draft';
	return post.isPublic ? 'public' : 'private';
};

export const blogCategoryIdSchema = z
	.string()
	.regex(/^[0-9a-f]{32}$/, 'Invalid category id');

export const blogPostIdSchema = z
	.string()
	.regex(/^[0-9a-f]{32}$/, 'Invalid blog post id');

export const blogSlugSchema = z
	.string()
	.trim()
	.min(1, 'Slug is required.')
	.max(120, 'Slug is too long.')
	.regex(
		/^[a-z0-9]+(?:-[a-z0-9]+)*$/,
		'Use lowercase letters, numbers and dashes only.'
	);

export const slugifyCategoryName = (name: string) =>
	name
		.trim()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 120);

export type BlogFilters = {
	q?: string;
	category?: string;
	status?: BlogStatus;
};

type BlogFilterParams = Record<string, string | string[] | undefined>;

const pickParam = (value: string | string[] | undefined) =>
	typeof value === 'string' ? value : undefined;

export const parseBlogFilters = (params: BlogFilterParams): BlogFilters => {
	const q = pickParam(params.q)?.trim().slice(0, 100);
	const category = pickParam(params.category);
	const status = pickParam(params.status);

	const parsedCategory = category
		? blogSlugSchema.safeParse(category)
		: undefined;
	const parsedStatus = status
		? blogStatusFilterSchema.safeParse(status)
		: undefined;

	return {
		q: q || undefined,
		category: parsedCategory?.success ? parsedCategory.data : undefined,
		status: parsedStatus?.success ? parsedStatus.data : undefined
	};
};

export const blogCategoryFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, 'Name is required.')
		.max(20, 'Name is too long.'),
	slug: blogSlugSchema
});

export const blogPostFormSchema = z.object({
	title: z
		.string()
		.trim()
		.min(1, 'Title is required')
		.max(50, 'Title is too long'),
	slug: blogSlugSchema,
	excerpt: z.preprocess(
		value =>
			value == null || (typeof value === 'string' && value.trim() === '')
				? null
				: value,
		z.string().trim().max(300, 'Excerpt is too long.').nullable()
	),
	content: z.string().trim().min(1, 'Content is required'),
	categoryId: blogCategoryIdSchema,
	isPublic: z.preprocess(
		value =>
			value === true || value === 'true' || value === 'on' || value === '1',
		z.boolean()
	),
	publishedAt: z.preprocess(
		value => (value === '' || value == null ? null : new Date(value as string)),
		z.date().nullable()
	)
});

export type BlogCategoryFormValues = z.infer<typeof blogCategoryFormSchema>;
export type BlogCategoryFieldErrors = Partial<
	Record<keyof BlogCategoryFormValues, string[]>
>;
export type BlogCategoryActionState = {
	errors?: BlogCategoryFieldErrors;
	message?: string;
	success?: boolean;
	category?: BlogCategory;
};

export const initialBlogCategoryActionState: BlogCategoryActionState = {};

export type BlogPostFormValues = z.infer<typeof blogPostFormSchema>;
export type BlogPostFieldErrors = Partial<
	Record<keyof BlogPostFormValues, string[]>
>;
export type BlogPostActionState = {
	errors?: BlogPostFieldErrors;
	message?: string;
	success?: boolean;
};

export const initialBlogPostActionState: BlogPostActionState = {};
