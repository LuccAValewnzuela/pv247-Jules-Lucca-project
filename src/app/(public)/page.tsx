import { MapPin, Video } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { Button } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle
} from '@/components/ui/card';
import { Loader } from '@/components/ui/loader';
import { formatPriceCents } from '@/lib/availability';
import { getPricingSessionTypes } from '@/server/session-types';
import { getBusinessName } from '@/server/settings';

export const metadata: Metadata = {
	description:
		'Book a therapy session in person or online. See the session types and prices, then pick a free slot in the calendar.'
};

const formats = [
	{
		icon: MapPin,
		title: 'In person',
		text: 'The session takes place at the practice.'
	},
	{
		icon: Video,
		title: 'Online',
		text: 'You get a video call link in your booking, nothing to install.'
	}
];

const HomeContent = async () => {
	const [businessName, sessionTypes] = await Promise.all([
		getBusinessName(),
		getPricingSessionTypes()
	]);

	return (
		<>
			<section className="flex flex-col items-start gap-6 py-12">
				<h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
					{businessName}
				</h1>
				<p className="text-muted-foreground max-w-xl text-lg">
					Individual therapy sessions, in person or online. Pick a session type
					and book a free slot in a few clicks.
				</p>
				<div className="flex flex-wrap gap-3">
					<Button asChild size="lg">
						<Link href="/book">Book a session</Link>
					</Button>
					<Button asChild size="lg" variant="outline">
						<Link href="/pricing">See pricing</Link>
					</Button>
				</div>
			</section>

			{sessionTypes.length > 0 && (
				<section
					aria-labelledby="sessions-title"
					className="flex flex-col gap-4"
				>
					<div className="flex flex-wrap items-baseline justify-between gap-2">
						<h2 id="sessions-title" className="text-2xl font-semibold">
							Sessions
						</h2>
						<Link
							href="/pricing"
							className="text-primary text-sm font-medium underline-offset-4 hover:underline"
						>
							All prices
						</Link>
					</div>
					<ul className="grid gap-4 sm:grid-cols-3">
						{sessionTypes.slice(0, 3).map(sessionType => (
							<li key={sessionType.id}>
								<Card className="h-full">
									<CardHeader>
										<CardTitle>{sessionType.name}</CardTitle>
										<CardDescription>
											{sessionType.durationMinutes} min ·{' '}
											{formatPriceCents(sessionType.priceCents)}
										</CardDescription>
									</CardHeader>
								</Card>
							</li>
						))}
					</ul>
				</section>
			)}
		</>
	);
};

const HomePage = () => (
	<>
		<Suspense fallback={<Loader />}>
			<HomeContent />
		</Suspense>

		<section aria-labelledby="formats-title" className="flex flex-col gap-4">
			<h2 id="formats-title" className="text-2xl font-semibold">
				In person or online
			</h2>
			<ul className="grid gap-4 sm:grid-cols-2">
				{formats.map(format => (
					<li key={format.title}>
						<Card className="h-full">
							<CardHeader className="flex flex-row items-center gap-3">
								<format.icon className="text-primary size-5" aria-hidden />
								<CardTitle>{format.title}</CardTitle>
							</CardHeader>
							<CardContent className="text-muted-foreground text-sm">
								{format.text}
							</CardContent>
						</Card>
					</li>
				))}
			</ul>
		</section>

		<section className="bg-muted/50 flex flex-col items-start gap-4 rounded-xl p-6 sm:flex-row sm:items-center sm:justify-between">
			<div className="flex flex-col gap-1">
				<h2 className="text-lg font-semibold">A question before booking?</h2>
				<p className="text-muted-foreground text-sm">
					Send a message and you will get an answer by email.
				</p>
			</div>
			<Button asChild variant="outline">
				<Link href="/contact">Contact</Link>
			</Button>
		</section>
	</>
);

export default HomePage;
