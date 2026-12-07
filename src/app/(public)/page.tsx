import { MapPin, Video } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { PricingCard } from '@/components/pricing';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader } from '@/components/ui/loader';
import { getPricingSessionTypes } from '@/server/session-types';
import { getBusinessName } from '@/server/settings';

export const metadata: Metadata = {
	description:
		'Book a therapy session in person or online. See the session types and prices, then pick a free slot in the calendar.'
};

const steps = [
	{
		title: 'Choose a session',
		text: 'Pick the session type and whether you come to the practice or join online.'
	},
	{
		title: 'Pick a free slot',
		text: 'Sign in with Google and choose a time. You get an e-mail once it is confirmed.'
	},
	{
		title: 'Pay by bank transfer',
		text: 'Scan the QR code in your booking. You can cancel up to 48 hours before.'
	}
];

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

const BusinessName = async () => (
	<p className="text-primary text-sm font-semibold">
		{await getBusinessName()}
	</p>
);

const Sessions = async () => {
	const sessionTypes = await getPricingSessionTypes();

	if (sessionTypes.length === 0) {
		return (
			<p className="text-muted-foreground rounded-xl border border-dashed p-6 text-sm">
				No session types are available at the moment.
			</p>
		);
	}

	return (
		<ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{sessionTypes.slice(0, 3).map(sessionType => (
				<li key={sessionType.id} className="grid">
					<PricingCard sessionType={sessionType} />
				</li>
			))}
		</ul>
	);
};

const HomePage = () => (
	<>
		<section className="flex flex-col items-start gap-6 py-8 sm:py-12">
			<Suspense fallback={null}>
				<BusinessName />
			</Suspense>
			<h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
				Therapy sessions, in person or online
			</h1>
			<p className="text-muted-foreground max-w-xl text-lg">
				See the prices, pick a free slot and book in a few clicks.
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

		<section aria-labelledby="steps-title" className="flex flex-col gap-4">
			<h2 id="steps-title" className="text-2xl font-semibold">
				How it works
			</h2>
			<ol className="grid gap-4 sm:grid-cols-3">
				{steps.map((step, index) => (
					<li key={step.title}>
						<Card className="h-full">
							<CardHeader className="flex flex-row items-center gap-3">
								<span className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-full font-semibold">
									{index + 1}
								</span>
								<CardTitle>{step.title}</CardTitle>
							</CardHeader>
							<CardContent className="text-muted-foreground text-sm">
								{step.text}
							</CardContent>
						</Card>
					</li>
				))}
			</ol>
		</section>

		<section aria-labelledby="sessions-title" className="flex flex-col gap-4">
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
			<Suspense fallback={<Loader />}>
				<Sessions />
			</Suspense>
		</section>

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
					Send a message and you will get an answer by e-mail.
				</p>
			</div>
			<Button asChild variant="outline">
				<Link href="/contact">Contact</Link>
			</Button>
		</section>
	</>
);

export default HomePage;
