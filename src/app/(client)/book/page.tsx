import type { Metadata } from 'next';
import { Suspense } from 'react';

import { isTherapist, requireUser } from '@/auth/session';
import { BookingForm } from '@/components/bookings';
import { PageHeader } from '@/components/layout';
import { Loader } from '@/components/ui/loader';
import { toSlotOptions } from '@/lib/bookings';
import { getActiveSessionTypes, getBookableSlots } from '@/server/bookings';
import { getClients } from '@/server/clients';

export const metadata: Metadata = { title: 'Book a session' };

const BookingSection = async () => {
	const session = await requireUser('/book');
	const therapist = isTherapist(session);
	const [sessionTypes, clients] = await Promise.all([
		getActiveSessionTypes(),
		therapist ? getClients() : Promise.resolve([])
	]);
	if (sessionTypes.length === 0) {
		return (
			<p className="border-border text-muted-foreground rounded-lg border p-6 text-sm">
				No session types are currently available.
			</p>
		);
	}

	const defaultSessionTypeId = sessionTypes[0].id;
	const result = await getBookableSlots(defaultSessionTypeId);

	return (
		<BookingForm
			sessionTypes={sessionTypes}
			initialSlots={toSlotOptions(result?.slots ?? [])}
			defaultSessionTypeId={defaultSessionTypeId}
			isTherapist={therapist}
			clients={clients}
		/>
	);
};

const BookPage = () => (
	<>
		<PageHeader
			title="Book a session"
			description="Pick a session type, a day and a free time slot."
		/>
		<Suspense fallback={<Loader />}>
			<BookingSection />
		</Suspense>
	</>
);

export default BookPage;
