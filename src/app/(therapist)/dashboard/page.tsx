import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { requireTherapist } from '@/auth/session';
import { PageHeader } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Loader } from '@/components/ui/loader';

export const metadata: Metadata = { title: 'Dashboard' };

const Dashboard = async () => {
	const { user } = await requireTherapist('/dashboard');

	return (
		<div className="flex flex-col gap-6">
			<p>Welcome, {user.name}.</p>
			<nav aria-label="Therapist sections" className="flex flex-wrap gap-3">
				<Button asChild variant="outline">
					<Link href="/dashboard/session-types">Session types</Link>
				</Button>
				<Button asChild variant="outline">
					<Link href="/dashboard/availability">Availability</Link>
				</Button>
				<Button asChild variant="outline">
					<Link href="/dashboard/bookings">Bookings</Link>
				</Button>
				<Button asChild variant="outline">
					<Link href="/dashboard/clients">Clients</Link>
				</Button>
				<Button asChild variant="outline">
					<Link href="/dashboard/messages">Messages</Link>
				</Button>
				<Button asChild variant="outline">
					<Link href="/dashboard/settings">Bank settings</Link>
				</Button>
				<Button asChild variant="outline">
					<Link href="/dashboard/blog">Blog Page</Link>
				</Button>
			</nav>
		</div>
	);
};

const DashboardPage = () => (
	<>
		<PageHeader title="Dashboard" />
		<Suspense fallback={<Loader />}>
			<Dashboard />
		</Suspense>
	</>
);

export default DashboardPage;
