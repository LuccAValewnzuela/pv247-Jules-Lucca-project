'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/cn';

export type NavLink = { href: string; label: string };

export const NavLinks = ({ links }: { links: NavLink[] }) => {
	const pathname = usePathname();

	return (
		<nav className="hidden items-center gap-1 md:flex">
			{links.map(link => (
				<Link
					key={link.href}
					href={link.href}
					className={cn(
						'text-muted-foreground hover:text-foreground rounded-lg px-3 py-1.5 text-sm font-medium',
						pathname === link.href && 'bg-secondary text-secondary-foreground'
					)}
				>
					{link.label}
				</Link>
			))}
		</nav>
	);
};
