import { type ReactNode } from 'react';

type PageHeaderProps = {
	title: string;
	children?: ReactNode;
};

export const PageHeader = ({ title, children }: PageHeaderProps) => (
	<div className="flex flex-wrap items-center justify-between gap-4">
		<h1 className="text-2xl font-semibold">{title}</h1>
		{children}
	</div>
);
