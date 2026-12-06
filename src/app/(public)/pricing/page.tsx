import type { Metadata } from 'next';
import { Suspense } from 'react';

import { PageHeader } from '@/components/layout';
import { PricingCard } from '@/components/pricing';
import { Loader } from '@/components/ui/loader';
import { getPricingSessionTypes } from '@/server/session-types';

export const metadata: Metadata = {
	title: 'Pricing',
	description:
		'Session types, durations and prices. Sessions take place in person or online.'
};

const PricingList = async () => {
	const sessionTypes = await getPricingSessionTypes();

	if (sessionTypes.length === 0) {
		return (
			<p className="text-muted-foreground rounded-xl border border-dashed p-6 text-sm">
				No session types are available at the moment.
			</p>
		);
	}

	return (
		<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{sessionTypes.map(sessionType => (
				<PricingCard key={sessionType.id} sessionType={sessionType} />
			))}
		</div>
	);
};

const PricingPage = () => (
	<>
		<PageHeader title="Pricing" />
		<p className="text-muted-foreground max-w-2xl">
			Every session can take place in person or online. Pick the one that fits
			you and choose a free slot in the calendar.
		</p>
		<Suspense fallback={<Loader />}>
			<PricingList />
		</Suspense>
	</>
);

export default PricingPage;
