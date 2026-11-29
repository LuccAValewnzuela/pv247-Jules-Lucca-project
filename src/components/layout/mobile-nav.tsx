'use client';

import { Menu } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { Button } from '@/components/ui/button';
import {
	Sheet,
	SheetClose,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetTrigger
} from '@/components/ui/sheet';
import { cn } from '@/lib/cn';

import { isActiveLink, type NavLink } from './nav-config';

type MobileNavProps = {
	links: NavLink[];
	isLoggedIn: boolean;
};

export const MobileNav = ({ links, isLoggedIn }: MobileNavProps) => {
	const pathname = usePathname();

	return (
		<Sheet>
			<SheetTrigger asChild>
				<Button
					variant="ghost"
					size="icon"
					className="md:hidden"
					aria-label="Open menu"
				>
					<Menu />
				</Button>
			</SheetTrigger>
			<SheetContent side="right" className="w-72">
				<SheetHeader>
					<SheetTitle>Menu</SheetTitle>
				</SheetHeader>
				<nav aria-label="Mobile" className="flex flex-col gap-1 px-4">
					{links.map(link => {
						const active = isActiveLink(pathname, link.href);

						return (
							<SheetClose asChild key={link.href}>
								<Link
									href={link.href}
									aria-current={active ? 'page' : undefined}
									className={cn(
										'hover:bg-muted rounded-lg px-3 py-2 text-sm font-medium',
										active && 'bg-secondary text-secondary-foreground'
									)}
								>
									{link.label}
								</Link>
							</SheetClose>
						);
					})}
					{!isLoggedIn && (
						<SheetClose asChild>
							<Button asChild className="mt-4">
								<Link href="/login">Log in</Link>
							</Button>
						</SheetClose>
					)}
				</nav>
			</SheetContent>
		</Sheet>
	);
};
