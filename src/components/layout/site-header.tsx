import { Leaf } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';

import { getSession } from '@/auth/session';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

import { MobileNav } from './mobile-nav';
import { getNavLinks } from './nav-config';
import { NavLinks } from './nav-links';
import { UserMenu } from './user-menu';

// reads the session, so it streams inside a Suspense boundary
const HeaderNav = async () => {
	const session = await getSession();
	const links = getNavLinks(session?.user.role);

	return (
		<>
			<NavLinks links={links} className="hidden md:flex" />
			<div className="ml-auto flex items-center gap-2">
				{session ? (
					<UserMenu
						name={session.user.name}
						email={session.user.email}
						image={session.user.image}
					/>
				) : (
					<Button asChild size="sm" className="hidden md:inline-flex">
						<Link href="/login">Log in</Link>
					</Button>
				)}
				<MobileNav links={links} isLoggedIn={Boolean(session)} />
			</div>
		</>
	);
};

const HeaderNavSkeleton = () => (
	<div className="ml-auto flex items-center gap-2">
		<Skeleton className="hidden h-7 w-64 md:block" />
		<Skeleton className="size-8 rounded-full" />
	</div>
);

export const SiteHeader = () => (
	<header className="bg-background/80 sticky top-0 z-40 border-b backdrop-blur">
		<div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-6 px-4 sm:px-6">
			<Link href="/" className="flex items-center gap-2 font-semibold">
				<Leaf className="text-primary size-5" />
				Therapist Booking
			</Link>
			<Suspense fallback={<HeaderNavSkeleton />}>
				<HeaderNav />
			</Suspense>
		</div>
	</header>
);
