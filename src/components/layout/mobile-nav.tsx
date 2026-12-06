'use client';

import { Menu } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import {
	Sheet,
	SheetClose,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetTrigger
} from '@/components/ui/sheet';

import { type NavLink } from './nav-links';

export const MobileNav = ({ links }: { links: NavLink[] }) => (
	<Sheet>
		<SheetTrigger asChild>
			<Button
				variant="ghost"
				size="icon"
				className="lg:hidden"
				aria-label="Open menu"
			>
				<Menu />
			</Button>
		</SheetTrigger>
		<SheetContent>
			<SheetHeader>
				<SheetTitle>Menu</SheetTitle>
			</SheetHeader>
			<nav className="flex flex-col gap-1 px-4">
				{links.map(link => (
					<SheetClose asChild key={link.href}>
						<Link
							href={link.href}
							className="hover:bg-muted rounded-lg px-3 py-2 text-sm font-medium"
						>
							{link.label}
						</Link>
					</SheetClose>
				))}
			</nav>
		</SheetContent>
	</Sheet>
);
