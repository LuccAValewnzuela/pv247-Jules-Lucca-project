import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { requireTherapist } from '@/auth/session';
import { StatusBadge } from '@/components/bookings';
import { PageHeader } from '@/components/layout';
import { Button } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle
} from '@/components/ui/card';
import { Loader } from '@/components/ui/loader';
import { formatPragueDateTime } from '@/lib/availability';
import { formatLabels, toPragueDateKey } from '@/lib/bookings';
import { getDashboardBookings } from '@/server/bookings';
import { getNewMessagesCount } from '@/server/contact-messages';

export const metadata: Metadata = { title: 'Dashboard' };

type StatCardProps = {
	title: string;
	value: number;
	linkLabel: string;
	href: string;
};

const StatCard = ({ title, value, linkLabel, href }: StatCardProps) => (
	<Card className="h-full">
		<CardHeader>
			<CardDescription>{title}</CardDescription>
			<CardTitle className="text-3xl">{value}</CardTitle>
		</CardHeader>
		<CardContent className="mt-auto text-sm">
			<Link
				href={href}
				className="text-primary font-medium underline-offset-4 hover:underline"
			>
				{linkLabel}
			</Link>
		</CardContent>
	</Card>
);

const Dashboard = async () => {
	const { user } = await requireTherapist('/dashboard');
	const [{ pendingCount, toCompleteCount, upcoming }, newMessagesCount] =
		await Promise.all([getDashboardBookings(), getNewMessagesCount()]);

	return (
		<>
			<p className="text-muted-foreground">Welcome back, {user.name}.</p>

			<ul className="grid gap-4 sm:grid-cols-3">
				<li>
					<StatCard
						title="Waiting for confirmation"
						value={pendingCount}
						linkLabel="See bookings"
						href="/dashboard/bookings"
					/>
				</li>
				<li>
					<StatCard
						title="Sessions to mark as completed"
						value={toCompleteCount}
						linkLabel="See bookings"
						href="/dashboard/bookings"
					/>
				</li>
				<li>
					<StatCard
						title="New messages"
						value={newMessagesCount}
						linkLabel="See messages"
						href="/dashboard/messages"
					/>
				</li>
			</ul>

			<section className="flex flex-col gap-4">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<h2 className="text-xl font-semibold">Next sessions</h2>
					<Button asChild size="sm" variant="outline">
						<Link href="/book">Create booking</Link>
					</Button>
				</div>

				{upcoming.length === 0 ? (
					<p className="text-muted-foreground rounded-xl border border-dashed p-6 text-sm">
						No upcoming sessions.
					</p>
				) : (
					<ul className="flex flex-col divide-y rounded-xl border">
						{upcoming.map(booking => (
							<li key={booking.id}>
								<Link
									href={`/dashboard/bookings?month=${toPragueDateKey(booking.startsAt).slice(0, 7)}`}
									className="hover:bg-muted/50 flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:gap-4"
								>
									<span className="font-medium sm:w-48">
										{formatPragueDateTime(booking.startsAt)}
									</span>
									<span className="flex-1">
										{booking.client.name} · {booking.sessionType.name} ·{' '}
										{formatLabels[booking.format]}
									</span>
									<StatusBadge status={booking.status} />
								</Link>
							</li>
						))}
					</ul>
				)}
			</section>
		</>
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
