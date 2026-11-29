'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/cn';

import { isActiveLink, type NavLink } from './nav-config';

type NavLinksProps = {
	links: NavLink[];
	className?: string;
};

export const NavLinks = ({ links, className }: NavLinksProps) => {
	const pathname = usePathname();

	return (
		<nav aria-label="Main" className={cn('items-center gap-1', className)}>
			{links.map(link => {
				const active = isActiveLink(pathname, link.href);

				return (
					<Link
						key={link.href}
						href={link.href}
						aria-current={active ? 'page' : undefined}
						className={cn(
							'text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
							active && 'bg-secondary text-secondary-foreground'
						)}
					>
						{link.label}
					</Link>
				);
			})}
		</nav>
	);
};
