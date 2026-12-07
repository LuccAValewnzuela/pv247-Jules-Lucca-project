import type { Metadata } from 'next';
import Link from 'next/link';

import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
	title: 'Page not found'
};

const NotFound = () => (
	<main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center sm:px-6">
		<h1 className="text-3xl font-semibold">Page not found</h1>
		<p className="text-muted-foreground">This page does not exist.</p>
		<Button asChild>
			<Link href="/">Back to home</Link>
		</Button>
	</main>
);

export default NotFound;
