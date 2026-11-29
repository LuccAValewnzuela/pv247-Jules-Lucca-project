import { type ReactNode } from 'react';

type PageHeaderProps = {
	title: string;
	description?: string;
	// actions shown on the right
	children?: ReactNode;
};

export const PageHeader = ({
	title,
	description,
	children
}: PageHeaderProps) => (
	<div className="flex flex-wrap items-end justify-between gap-4">
		<div className="flex flex-col gap-1">
			<h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
			{description && (
				<p className="text-muted-foreground text-sm">{description}</p>
			)}
		</div>
		{children && <div className="flex flex-wrap gap-2">{children}</div>}
	</div>
);
