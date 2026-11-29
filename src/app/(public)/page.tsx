import Link from 'next/link';

import { Button } from '@/components/ui/button';

// simple landing for now, the real home + pricing comes with #19
const HomePage = () => (
	<section className="flex flex-1 flex-col items-start justify-center gap-6 py-12">
		<h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
			Take the time you need, book a session in a few clicks.
		</h1>
		<p className="text-muted-foreground max-w-xl text-lg">
			Choose a session type, pick a free slot in the calendar and meet in person
			or online.
		</p>
		<div className="flex flex-wrap gap-3">
			<Button asChild size="lg">
				<Link href="/book">Book a session</Link>
			</Button>
			<Button asChild size="lg" variant="outline">
				<Link href="/my-bookings">My bookings</Link>
			</Button>
		</div>
	</section>
);

export default HomePage;
