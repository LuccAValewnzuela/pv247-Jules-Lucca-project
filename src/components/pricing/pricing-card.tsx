import Link from 'next/link';

import { Button } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle
} from '@/components/ui/card';
import { formatPriceCents } from '@/lib/availability';
import type { PricingSessionType } from '@/server/session-types';

type PricingCardProps = {
	sessionType: PricingSessionType;
};

export const PricingCard = ({ sessionType }: PricingCardProps) => (
	<Card className="flex flex-col">
		<CardHeader>
			<CardTitle>{sessionType.name}</CardTitle>
			<CardDescription>{sessionType.durationMinutes} min</CardDescription>
		</CardHeader>
		<CardContent className="flex flex-1 flex-col gap-4">
			<p className="text-3xl font-semibold">
				{formatPriceCents(sessionType.priceCents)}
			</p>
			<p className="text-muted-foreground text-sm">{sessionType.description}</p>
		</CardContent>
		<CardFooter>
			<Button asChild className="w-full">
				<Link href="/book">Book this session</Link>
			</Button>
		</CardFooter>
	</Card>
);
