import 'server-only';
import { and, asc, desc, eq, isNotNull, isNull, like, or } from 'drizzle-orm';
import { cache } from 'react';

import { db } from '@/db/client';
import { blogCategories, blogPosts } from '@/db/schema';
import type { BlogStatus } from '@/lib/blog';

export type BlogVisibility = 'public' | 'therapist';

export type GetPostsFilters = {
	visibility?: BlogVisibility;
	postSlug?: string;
	categorySlug?: string;
	search?: string;
	status?: BlogStatus;
};

const searchPattern = (search: string) => {
	const term = search.trim().replace(/[%_]/g, '').slice(0, 100);
	return term ? `%${term}%` : undefined;
};

const statusCondition = (status: BlogStatus) => {
	if (status === 'draft') return isNull(blogPosts.publishedAt);
	if (status === 'public')
		return and(isNotNull(blogPosts.publishedAt), eq(blogPosts.isPublic, true));
	return and(isNotNull(blogPosts.publishedAt), eq(blogPosts.isPublic, false));
};

export const getPosts = async ({
	visibility = 'public',
	postSlug,
	categorySlug,
	search,
	status
}: GetPostsFilters = {}) => {
	const pattern = search ? searchPattern(search) : undefined;

	return db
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
				categorySlug ? eq(blogCategories.slug, categorySlug) : undefined,
				pattern
					? or(like(blogPosts.title, pattern), like(blogPosts.excerpt, pattern))
					: undefined,
				status ? statusCondition(status) : undefined
			)
		)
		.orderBy(desc(blogPosts.publishedAt), desc(blogPosts.createdAt));
};

export type BlogPostListItem = Awaited<ReturnType<typeof getPosts>>[number];

export const getPostBySlug = cache(async (slug: string) =>
	db.query.blogPosts.findFirst({
		where: and(
			eq(blogPosts.slug, slug),
			isNotNull(blogPosts.publishedAt),
			eq(blogPosts.isPublic, true)
		),
		with: { category: true }
	})
);

export const getPostById = async (id: string) =>
	db.query.blogPosts.findFirst({
		where: eq(blogPosts.id, id),
		with: { category: true }
	});

export const getCategories = async () =>
	db.select().from(blogCategories).orderBy(asc(blogCategories.name));
