import type { Metadata } from 'next';
import { Suspense } from 'react';

import { requireTherapist } from '@/auth/session';
import { AvailabilityForm, AvailabilityList } from '@/components/availability';
import { PageHeader } from '@/components/layout';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle
} from '@/components/ui/card';
import { Loader } from '@/components/ui/loader';
import { getUpcomingAvailabilityBlocks } from '@/server/availability';

export const metadata: Metadata = { title: 'Availability' };

const AvailabilityContent = async () => {
	await requireTherapist('/dashboard/availability');
	const blocks = await getUpcomingAvailabilityBlocks();

	return (
		<div className="flex flex-col gap-8">
			<Card className="max-w-2xl">
				<CardHeader>
					<CardTitle>Add a block</CardTitle>
					<CardDescription>
						Clients can book sessions inside this time range.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<AvailabilityForm />
				</CardContent>
			</Card>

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
