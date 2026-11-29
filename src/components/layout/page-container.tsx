import { type ComponentProps } from 'react';

import { cn } from '@/lib/cn';

export const PageContainer = ({
	className,
	...props
}: ComponentProps<'main'>) => (
	<main
		className={cn(
			'mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6',
			className
		)}
		{...props}
	/>
);
