import type { Metadata } from 'next';
import { Suspense } from 'react';

import { requireTherapist } from '@/auth/session';
import { AvailabilityForm, AvailabilityList } from '@/components/availability';
import { PageHeader } from '@/components/layout';
import { Loader } from '@/components/ui/loader';
import { getUpcomingAvailabilityBlocks } from '@/server/availability';

export const metadata: Metadata = { title: 'Availability' };

const AvailabilityContent = async () => {
	await requireTherapist('/dashboard/availability');
	const blocks = await getUpcomingAvailabilityBlocks();

	return (
		<div className="flex flex-col gap-8">
			<section className="flex flex-col gap-4">
				<h2 className="text-lg font-semibold">Add a block</h2>
				<AvailabilityForm />
			</section>

			<section className="flex flex-col gap-4">
				<h2 className="text-lg font-semibold">Upcoming blocks</h2>
				<AvailabilityList blocks={blocks} />
			</section>
		</div>
	);
};

const AvailabilityPage = () => (
	<>
		<PageHeader
			title="Availability"
			description="Time blocks in which clients can book a session."
		/>
		<Suspense fallback={<Loader />}>
			<AvailabilityContent />
		</Suspense>
	</>
);

export default AvailabilityPage;
