'use client';

import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { FieldError, FormAlert } from '@/components/ui/field-error';
import { Input } from '@/components/ui/input';
import type { BlogCategory } from '@/db/schema';
import { slugifyCategoryName, type BlogCategoryFieldErrors } from '@/lib/blog';
import { createBlogCategory } from '@/server/blog-actions';

type CategoryQuickCreateProps = {
	onCreated: (category: BlogCategory) => void;
};

export const CategoryQuickCreate = ({
	onCreated
}: CategoryQuickCreateProps) => {
	const router = useRouter();
	const [open, setOpen] = useState(false);
	const [name, setName] = useState('');
	const [errors, setErrors] = useState<BlogCategoryFieldErrors>();
	const [message, setMessage] = useState<string>();
	const [pending, startTransition] = useTransition();

	const slug = slugifyCategoryName(name);
	const canCreate = name.trim() !== '' && slug !== '';

	const reset = () => {
		setName('');
		setErrors(undefined);
		setMessage(undefined);
	};

	const create = () =>
		startTransition(async () => {
			const formData = new FormData();
			formData.set('name', name);
			formData.set('slug', slug);

			const result = await createBlogCategory({}, formData);

			if (result.errors) {
				setErrors(result.errors);
				setMessage(undefined);
				return;
			}

			if (result.message || !result.category) {
				setErrors(undefined);
				setMessage(result.message ?? 'Could not create category.');
				return;
			}

			onCreated(result.category);
			toast.success('Category created');
			reset();
			setOpen(false);
			router.refresh();
		});

	return (
		<div className="flex flex-col gap-2">
			<Button
				type="button"
				variant="outline"
				size="sm"
				className="w-fit"
				aria-expanded={open}
				onClick={() => {
					setOpen(value => !value);
					setErrors(undefined);
					setMessage(undefined);
				}}
			>
				<Plus />
				{open ? 'Cancel new category' : 'New category'}
			</Button>

			{open && (
				<div className="flex flex-col gap-3 rounded-lg border border-dashed p-3">
					<Field>
						<FieldLabel htmlFor="new-category-name" className="text-sm">
							New category
						</FieldLabel>
						<Input
							id="new-category-name"
							value={name}
							onChange={event => setName(event.target.value)}
							onKeyDown={event => {
								if (event.key !== 'Enter') return;

								event.preventDefault();
								if (canCreate && !pending) create();
							}}
							placeholder="e.g. Sleep & stress"
							autoComplete="off"
						/>
						<p className="text-muted-foreground text-sm">slug: {slug || '—'}</p>
						<FieldError messages={errors?.name ?? errors?.slug} />
					</Field>

					<FormAlert message={message} />

					<div className="flex justify-end">
						<Button
							type="button"
							disabled={!canCreate || pending}
							onClick={create}
						>
							<Plus />
							{pending ? 'Adding…' : 'Add category'}
						</Button>
					</div>
				</div>
			)}
		</div>
	);
};
