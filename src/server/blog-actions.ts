'use server';

import { and, eq, ne, or } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

import { assertTherapist } from '@/auth/session';
import { db } from '@/db/client';
import { blogCategories, blogPosts } from '@/db/schema';
import {
	blogCategoryFormSchema,
	blogCategoryIdSchema,
	blogPostFormSchema,
	blogPostIdSchema,
	type BlogCategoryActionState,
	type BlogPostActionState
} from '@/lib/blog';

const blogPath = '/dashboard/blog';
const publicBlogPath = '/blog';

const revalidateBlog = (...slugs: (string | null | undefined)[]) => {
	revalidatePath(blogPath);
	revalidatePath(publicBlogPath);
	for (const slug of slugs) {
		if (slug) revalidatePath(`${publicBlogPath}/${slug}`);
	}
};

const findCategoryNameOrSlugConflict = async (
	name: string,
	slug: string,
	excludeId?: string
) =>
	db
		.select({ id: blogCategories.id })
		.from(blogCategories)
		.where(
			and(
				excludeId ? ne(blogCategories.id, excludeId) : undefined,
				or(eq(blogCategories.name, name), eq(blogCategories.slug, slug))
			)
		)
		.limit(1);

const findPostSlugConflict = async (slug: string, excludeId?: string) =>
	db
		.select({ id: blogPosts.id })
		.from(blogPosts)
		.where(
			and(
				excludeId ? ne(blogPosts.id, excludeId) : undefined,
				eq(blogPosts.slug, slug)
			)
		)
		.limit(1);

export const createBlogCategory = async (
	_prevState: BlogCategoryActionState,
	formData: FormData
): Promise<BlogCategoryActionState> => {
	await assertTherapist();

	const parsed = blogCategoryFormSchema.safeParse(Object.fromEntries(formData));
	if (!parsed.success) {
		return { errors: parsed.error.flatten().fieldErrors };
	}

	const { name, slug } = parsed.data;

	const conflict = await findCategoryNameOrSlugConflict(name, slug);
	if (conflict.length > 0) {
		return { message: 'A category with this name or slug already exists.' };
	}

	await db.insert(blogCategories).values({ name, slug });

	revalidateBlog();

	const [category] = await db
		.select()
		.from(blogCategories)
		.where(eq(blogCategories.slug, slug))
		.limit(1);

	return { success: true, category };
};

export const updateBlogCategory = async (
	_prevState: BlogCategoryActionState,
	formData: FormData
): Promise<BlogCategoryActionState> => {
	await assertTherapist();

	const parsedId = blogCategoryIdSchema.safeParse(formData.get('id'));
	if (!parsedId.success) {
		return { message: 'Invalid category.' };
	}

	const parsed = blogCategoryFormSchema.safeParse(Object.fromEntries(formData));
	if (!parsed.success) {
		return { errors: parsed.error.flatten().fieldErrors };
	}

	const existing = await db
		.select({ id: blogCategories.id })
		.from(blogCategories)
		.where(eq(blogCategories.id, parsedId.data))
		.limit(1);
	if (existing.length === 0) {
		return { message: 'Category not found.' };
	}

	const { name, slug } = parsed.data;

	const conflict = await findCategoryNameOrSlugConflict(
		name,
		slug,
		parsedId.data
	);
	if (conflict.length > 0) {
		return { message: 'A category with this name or slug already exists.' };
	}

	await db
		.update(blogCategories)
		.set({ name, slug })
		.where(eq(blogCategories.id, parsedId.data));

	revalidateBlog();

	return { success: true };
};

export const deleteBlogCategory = async (
	_prevState: BlogCategoryActionState,
	formData: FormData
): Promise<BlogCategoryActionState> => {
	await assertTherapist();

	const parsedId = blogCategoryIdSchema.safeParse(formData.get('id'));
	if (!parsedId.success) {
		return { message: 'Invalid category.' };
	}

	const existing = await db
		.select({ id: blogCategories.id })
		.from(blogCategories)
		.where(eq(blogCategories.id, parsedId.data))
		.limit(1);
	if (existing.length === 0) {
		return { message: 'Category not found.' };
	}

	const posts = await db
		.select({ id: blogPosts.id })
		.from(blogPosts)
		.where(eq(blogPosts.categoryId, parsedId.data))
		.limit(1);
	if (posts.length > 0) {
		return {
			message: 'This category still has posts. Move or delete them first.'
		};
	}

	await db.delete(blogCategories).where(eq(blogCategories.id, parsedId.data));

	revalidateBlog();

	return { success: true };
};

export const createBlogPost = async (
	_prevState: BlogPostActionState,
	formData: FormData
): Promise<BlogPostActionState> => {
	await assertTherapist();

	const parsed = blogPostFormSchema.safeParse(Object.fromEntries(formData));
	if (!parsed.success) {
		return { errors: parsed.error.flatten().fieldErrors };
	}

	const { categoryId, slug } = parsed.data;

	const category = await db.query.blogCategories.findFirst({
		where: eq(blogCategories.id, categoryId),
		columns: { id: true }
	});
	if (!category) {
		return { message: 'Category not found.' };
	}

	const conflict = await findPostSlugConflict(slug);
	if (conflict.length > 0) {
		return { message: 'A post with this slug already exists.' };
	}

	await db.insert(blogPosts).values(parsed.data);

	revalidateBlog(slug);

	return { success: true };
};

export const updateBlogPost = async (
	_prevState: BlogPostActionState,
	formData: FormData
): Promise<BlogPostActionState> => {
	await assertTherapist();

	const parsedId = blogPostIdSchema.safeParse(formData.get('id'));
	if (!parsedId.success) {
		return { message: 'Invalid post.' };
	}

	const parsed = blogPostFormSchema.safeParse(Object.fromEntries(formData));
	if (!parsed.success) {
		return { errors: parsed.error.flatten().fieldErrors };
	}

	const existing = await db.query.blogPosts.findFirst({
		where: eq(blogPosts.id, parsedId.data),
		columns: { id: true, slug: true }
	});
	if (!existing) {
		return { message: 'Post not found.' };
	}

	const { categoryId, slug, publishedAt, ...rest } = parsed.data;

	const category = await db.query.blogCategories.findFirst({
		where: eq(blogCategories.id, categoryId),
		columns: { id: true }
	});
	if (!category) {
		return { message: 'Category not found.' };
	}

	const conflict = await findPostSlugConflict(slug, parsedId.data);
	if (conflict.length > 0) {
		return { message: 'A post with this slug already exists.' };
	}

	await db
		.update(blogPosts)
		.set(
			formData.has('publishedAt')
				? { ...rest, categoryId, slug, publishedAt }
				: { ...rest, categoryId, slug }
		)
		.where(eq(blogPosts.id, parsedId.data));

	revalidateBlog(existing.slug, slug);

	return { success: true };
};

export const toggleBlogPostStatus = async (
	_prevState: BlogPostActionState,
	formData: FormData
): Promise<BlogPostActionState> => {
	await assertTherapist();

	const parsedId = blogPostIdSchema.safeParse(formData.get('id'));
	if (!parsedId.success) {
		return { message: 'Invalid post.' };
	}

	const post = await db.query.blogPosts.findFirst({
		where: eq(blogPosts.id, parsedId.data),
		columns: { id: true, slug: true, isPublic: true, publishedAt: true }
	});
	if (!post) {
		return { message: 'Post not found.' };
	}

	const next = post.publishedAt
		? { isPublic: !post.isPublic }
		: { publishedAt: new Date(), isPublic: true };

	await db.update(blogPosts).set(next).where(eq(blogPosts.id, post.id));

	revalidateBlog(post.slug);

	return { success: true };
};

export const deleteBlogPost = async (
	_prevState: BlogPostActionState,
	formData: FormData
): Promise<BlogPostActionState> => {
	await assertTherapist();

	const parsedId = blogPostIdSchema.safeParse(formData.get('id'));
	if (!parsedId.success) {
		return { message: 'Invalid post.' };
	}

	const post = await db.query.blogPosts.findFirst({
		where: eq(blogPosts.id, parsedId.data),
		columns: { id: true, slug: true }
	});
	if (!post) {
		return { message: 'Post not found.' };
	}

	await db.delete(blogPosts).where(eq(blogPosts.id, post.id));

	revalidateBlog(post.slug);

	return { success: true };
};
