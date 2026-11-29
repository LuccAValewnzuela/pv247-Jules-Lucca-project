import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

import { isTherapist, requireUser } from '@/auth/session';
import { BookingsCalendar } from '@/components/bookings';
import { PageHeader } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Loader } from '@/components/ui/loader';
import { buildMonthGrid, parseMonthParam } from '@/lib/calendar';
import { getBookingsForMonth } from '@/server/bookings';

export const metadata: Metadata = { title: 'My bookings' };

type MyBookingsProps = Pick<PageProps<'/my-bookings'>, 'searchParams'>;

const MyBookings = async ({ searchParams }: MyBookingsProps) => {
	const session = await requireUser('/my-bookings');
	if (isTherapist(session)) redirect('/dashboard');

	const { month: monthParam } = await searchParams;
	const month = parseMonthParam(monthParam);
	const bookings = await getBookingsForMonth(month, session.user.id);

	if (!bookings) {
		return (
			<p className="border-border text-muted-foreground rounded-lg border p-6 text-sm">
				No client profile is linked to this account.
			</p>
		);
	}

	return (
		<BookingsCalendar
			month={month}
			days={buildMonthGrid(month)}
			bookings={bookings}
			todayMonthKey={parseMonthParam(undefined).key}
			isTherapist={false}
		/>
	);
};

const MyBookingsPage = ({ searchParams }: PageProps<'/my-bookings'>) => (
	<>
		<PageHeader
			title="My bookings"
			description="Click a booking to see its details or cancel it."
		>
			<Button asChild>
				<Link href="/book">Book a session</Link>
			</Button>
		</PageHeader>
		<Suspense fallback={<Loader />}>
			<MyBookings searchParams={searchParams} />
		</Suspense>
	</>
);

export default MyBookingsPage;
