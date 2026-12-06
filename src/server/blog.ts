import 'server-only';
import { and, asc, desc, eq, isNotNull } from 'drizzle-orm';

import { db } from '@/db/client';
import { blogCategories, blogPosts } from '@/db/schema';

export type BlogVisibility = 'public' | 'therapist';

export type GetPostsFilters = {
	visibility?: BlogVisibility;
	postSlug?: string;
	categorySlug?: string;
};

export const getPosts = async ({
	visibility = 'public',
	postSlug,
	categorySlug
}: GetPostsFilters = {}) =>
	db
		.select({
			id: blogPosts.id,
			title: blogPosts.title,
			slug: blogPosts.slug,
			excerpt: blogPosts.excerpt,
			categoryId: blogPosts.categoryId,
			categoryName: blogCategories.name,
			categorySlug: blogCategories.slug,
			isPublic: blogPosts.isPublic,
			publishedAt: blogPosts.publishedAt,
			createdAt: blogPosts.createdAt,
			updatedAt: blogPosts.updatedAt
		})
		.from(blogPosts)
		.innerJoin(blogCategories, eq(blogPosts.categoryId, blogCategories.id))
		.where(
			and(
				visibility === 'public'
					? and(isNotNull(blogPosts.publishedAt), eq(blogPosts.isPublic, true))
					: undefined,
				postSlug ? eq(blogPosts.slug, postSlug) : undefined,
				categorySlug ? eq(blogCategories.slug, categorySlug) : undefined
			)
		)
		.orderBy(desc(blogPosts.publishedAt), desc(blogPosts.createdAt));

export type BlogPostListItem = Awaited<ReturnType<typeof getPosts>>[number];

export const getPostBySlug = async (slug: string) =>
	db.query.blogPosts.findFirst({
		where: and(
			eq(blogPosts.slug, slug),
			isNotNull(blogPosts.publishedAt),
			eq(blogPosts.isPublic, true)
		),
		with: { category: true }
	});

export const getPostById = async (id: string) =>
	db.query.blogPosts.findFirst({
		where: eq(blogPosts.id, id),
		with: { category: true }
	});

export const getCategories = async () =>
	db.select().from(blogCategories).orderBy(asc(blogCategories.name));
