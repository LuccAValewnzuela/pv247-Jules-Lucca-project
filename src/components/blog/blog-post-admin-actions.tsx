'use client';

import { Eye, EyeOff, Globe, Trash2 } from 'lucide-react';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import type { BlogPost } from '@/db/schema';
import { getBlogStatus } from '@/lib/blog';
import { deleteBlogPost, toggleBlogPostStatus } from '@/server/blog-actions';

type BlogPostAdminActionsProps = {
	post: Pick<BlogPost, 'id' | 'slug' | 'isPublic' | 'publishedAt'>;
};

export const BlogPostAdminActions = ({ post }: BlogPostAdminActionsProps) => {
	const [confirming, setConfirming] = useState(false);
	const [pending, startTransition] = useTransition();
	const status = getBlogStatus(post);

	const toggleLabel =
		status === 'draft'
			? 'Publish'
			: status === 'public'
				? 'Make private'
				: 'Make public';
	const successMessage =
		status === 'draft'
			? 'Article published'
			: status === 'public'
				? 'Article is now private'
				: 'Article is now public';
	const ToggleIcon =
		status === 'draft' ? Globe : status === 'public' ? EyeOff : Eye;

	const toggleStatus = () =>
		startTransition(async () => {
			const formData = new FormData();
			formData.set('id', post.id);

			const { message } = await toggleBlogPostStatus({}, formData);
			if (message) toast.error(message);
			else toast.success(successMessage);
		});

	const remove = () =>
		startTransition(async () => {
			const formData = new FormData();
			formData.set('id', post.id);

			const { message } = await deleteBlogPost({}, formData);
			if (message) toast.error(message);
			else toast.success('Article deleted');
		});

	return (
		<div className="flex flex-wrap items-center justify-end gap-2">
			<Button
				type="button"
				variant="outline"
				disabled={pending}
				onClick={toggleStatus}
			>
				<ToggleIcon />
				{toggleLabel}
			</Button>

			{confirming ? (
				<>
					<Button
						type="button"
						variant="ghost"
						disabled={pending}
						onClick={() => setConfirming(false)}
					>
						Keep
					</Button>
					<Button
						type="button"
						variant="destructive"
						disabled={pending}
						onClick={remove}
					>
						<Trash2 />
						{pending ? 'Deleting…' : 'Confirm delete'}
					</Button>
				</>
			) : (
				<Button
					type="button"
					variant="destructive"
					disabled={pending}
					onClick={() => setConfirming(true)}
				>
					<Trash2 />
					Delete
				</Button>
			)}
		</div>
	);
};
