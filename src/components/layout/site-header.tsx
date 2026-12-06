import Link from 'next/link';
import { Suspense } from 'react';

import { getSession } from '@/auth/session';
import { LogoutButton } from '@/components/auth/logout-button';
import { Button } from '@/components/ui/button';
import { siteName } from '@/lib/site';

import { MobileNav } from './mobile-nav';
import { type NavLink, NavLinks } from './nav-links';

const publicLinks: NavLink[] = [
	{ href: '/pricing', label: 'Pricing' },
	{ href: '/contact', label: 'Contact' }
];

const clientLinks: NavLink[] = [
	{ href: '/my-bookings', label: 'My bookings' },
	{ href: '/book', label: 'Book a session' },
	{ href: '/blog', label: 'Read blog' },
	...publicLinks
];

const therapistLinks: NavLink[] = [
	{ href: '/dashboard', label: 'Dashboard' },
	{ href: '/dashboard/bookings', label: 'Bookings' },
	{ href: '/dashboard/clients', label: 'Clients' },
	{ href: '/dashboard/messages', label: 'Messages' },
	{ href: '/dashboard/availability', label: 'Availability' },
	{ href: '/dashboard/session-types', label: 'Session types' },
	{ href: '/dashboard/settings', label: 'Bank settings' },
	{ href: '/dashboard/blog', label: 'Blog' }
];

const HeaderNav = async () => {
	const session = await getSession();

	if (!session) {
		return (
			<>
				<NavLinks links={publicLinks} />
				<div className="ml-auto flex items-center gap-2">
					<Button asChild size="sm">
						<Link href="/login">Log in</Link>
					</Button>
					<MobileNav links={publicLinks} />
				</div>
			</>
		);
	}

	const links =
		session.user.role === 'therapist' ? therapistLinks : clientLinks;

	return (
		<>
			<NavLinks links={links} />
			<div className="ml-auto flex items-center gap-2">
				<LogoutButton />
				<MobileNav links={links} />
			</div>
		</>
	);
};

export const SiteHeader = () => (
	<header className="border-b">
		<div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-6 px-4 sm:px-6">
			<Link href="/" className="font-semibold">
				{siteName}
			</Link>
			<Suspense>
				<HeaderNav />
			</Suspense>
		</div>
	</header>
);
