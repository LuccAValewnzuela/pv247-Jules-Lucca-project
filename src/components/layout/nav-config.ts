import type { Role } from '@/auth/session';

export type NavLink = { href: string; label: string };

const guestLinks: NavLink[] = [{ href: '/book', label: 'Book a session' }];

const clientLinks: NavLink[] = [
	{ href: '/my-bookings', label: 'My bookings' },
	{ href: '/book', label: 'Book a session' }
];

const therapistLinks: NavLink[] = [
	{ href: '/dashboard', label: 'Overview' },
	{ href: '/dashboard/bookings', label: 'Bookings' },
	{ href: '/dashboard/availability', label: 'Availability' },
	{ href: '/dashboard/session-types', label: 'Session types' }
];

export const getNavLinks = (role?: Role): NavLink[] => {
	if (role === 'therapist') return therapistLinks;
	if (role) return clientLinks;
	return guestLinks;
};

// "/dashboard" is only active on itself, other links also on their sub pages
export const isActiveLink = (pathname: string, href: string) =>
	href === '/dashboard'
		? pathname === href
		: pathname === href || pathname.startsWith(`${href}/`);
