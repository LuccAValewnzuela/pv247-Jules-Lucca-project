import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { requireTherapist } from '@/auth/session';
import { BookingsCalendar } from '@/components/bookings';
import { PageHeader } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Loader } from '@/components/ui/loader';
import { buildMonthGrid, parseMonthParam } from '@/lib/calendar';
import { getBookingsForMonth } from '@/server/bookings';

export const metadata: Metadata = { title: 'Bookings' };

type TherapistBookingCalendarProps = Pick<
	PageProps<'/dashboard/bookings'>,
	'searchParams'
>;

const TherapistBookingCalendar = async ({
	searchParams
}: TherapistBookingCalendarProps) => {
	await requireTherapist('/dashboard/bookings');

	const { month: monthParam } = await searchParams;
	const month = parseMonthParam(monthParam);
	const bookings = await getBookingsForMonth(month);

	if (!bookings) {
		return (
			<p className="border-border text-muted-foreground rounded-lg border p-6 text-sm">
				No bookings found.
			</p>
		);
	}

	return (
		<BookingsCalendar
			month={month}
			days={buildMonthGrid(month)}
			bookings={bookings}
			todayMonthKey={parseMonthParam(undefined).key}
			isTherapist={true}
		/>
	);
};

const TherapistBookings = ({
	searchParams
}: PageProps<'/dashboard/bookings'>) => (
	<>
		<PageHeader
			title="Bookings"
			description="All bookings of the month. Click one to confirm, reschedule or cancel it."
		>
			<Button asChild>
				<Link href="/book">Create booking</Link>
			</Button>
		</PageHeader>
		<Suspense fallback={<Loader />}>
			<TherapistBookingCalendar searchParams={searchParams} />
		</Suspense>
	</>
);

export default TherapistBookings;
