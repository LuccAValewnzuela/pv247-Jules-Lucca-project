'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useActionState, useEffect, useState } from 'react';

import { CategoryQuickCreate } from '@/components/blog/category-quick-create';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { FieldError, FormAlert } from '@/components/ui/field-error';
import { Input } from '@/components/ui/input';
import {
	NativeSelect,
	NativeSelectOption
} from '@/components/ui/native-select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import type { BlogCategory, BlogPost } from '@/db/schema';
import { initialBlogPostActionState } from '@/lib/blog';
import { createBlogPost, updateBlogPost } from '@/server/blog-actions';

type BlogPostFormProps = {
	categories: BlogCategory[];
	blog?: BlogPost;
};

const blogPath = '/dashboard/blog';

export const BlogPostForm = ({ categories, blog }: BlogPostFormProps) => {
	const isEdit = Boolean(blog);
	const [state, formAction, pending] = useActionState(
		isEdit ? updateBlogPost : createBlogPost,
		initialBlogPostActionState
	);
	const router = useRouter();
	const [categoryId, setCategoryId] = useState(blog?.categoryId ?? '');

	useEffect(() => {
		if (state.success) router.push(blogPath);
	}, [state.success, router]);

	const hasCategories = categories.length > 0;

	return (
		<form
			action={formAction}
			className="mx-auto flex w-full max-w-3xl flex-col gap-6 rounded-md border bg-white p-4"
		>
			{blog && <input type="hidden" name="id" value={blog.id} />}
			<input
				type="hidden"
				name="isPublic"
				value={blog ? String(blog.isPublic) : 'true'}
			/>

			<Field>
				<FieldLabel htmlFor="title" className="sr-only">
					Title
				</FieldLabel>
				<Input
					id="title"
					name="title"
					defaultValue={blog?.title}
					placeholder="Post title"
					aria-label="Title"
					autoFocus
					required
					className="h-auto border-none bg-transparent px-0 text-3xl font-semibold tracking-tight shadow-none focus-visible:ring-0"
				/>
				<FieldError messages={state.errors?.title} />
			</Field>

			<Field>
				<FieldLabel
					htmlFor="excerpt"
					className="text-muted-foreground text-sm font-normal"
				>
					Excerpt
				</FieldLabel>
				<Textarea
					id="excerpt"
					name="excerpt"
					rows={2}
					defaultValue={blog?.excerpt ?? ''}
					placeholder="Short summary for listing pages (optional)"
				/>
				<FieldError messages={state.errors?.excerpt} />
			</Field>

			<Separator />

			<Field>
				<FieldLabel htmlFor="content">Content</FieldLabel>
				<Textarea
					id="content"
					name="content"
					defaultValue={blog?.content}
					placeholder="Write your article…"
					required
					className="min-h-[60vh] resize-y"
				/>
				<FieldError messages={state.errors?.content} />
			</Field>

			<div className="grid gap-4 sm:grid-cols-2">
				<Field>
					<FieldLabel htmlFor="slug">Slug</FieldLabel>
					<Input
						id="slug"
						name="slug"
						defaultValue={blog?.slug}
						placeholder="my-article"
						required
					/>
					<p className="text-muted-foreground mx-2 text-sm">
						lowercase with dashes (e.g. sleep-article-1)
					</p>
					<FieldError messages={state.errors?.slug} />
				</Field>

				<Field>
					<FieldLabel htmlFor="categoryId">Category</FieldLabel>
					<NativeSelect
						id="categoryId"
						name="categoryId"
						value={categoryId}
						onChange={event => setCategoryId(event.target.value)}
						required
					>
						<NativeSelectOption value="">Select a category</NativeSelectOption>
						{categories.map(category => (
							<NativeSelectOption key={category.id} value={category.id}>
								{category.name}
							</NativeSelectOption>
						))}
					</NativeSelect>
					<FieldError messages={state.errors?.categoryId} />
				</Field>
			</div>

			<CategoryQuickCreate onCreated={category => setCategoryId(category.id)} />

			<div className="flex flex-col gap-3 rounded-md bg-white px-4 py-3">
				<FormAlert message={state.message} />
				{!hasCategories && (
					<p className="text-muted-foreground text-sm">
						Create a category before saving an article.
					</p>
				)}
				<div className="flex items-center justify-end gap-2">
					<Button asChild variant="outline">
						<Link href={blogPath}>Cancel</Link>
					</Button>
					<Button type="submit" disabled={pending || !hasCategories}>
						{pending ? 'Saving…' : isEdit ? 'Save changes' : 'Save draft'}
					</Button>
				</div>
			</div>
		</form>
	);
};
