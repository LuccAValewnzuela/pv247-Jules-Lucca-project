'use client';

import { Button } from '@/components/ui/button';

type ErrorPageProps = {
	retry: () => void;
};

const ErrorPage = ({ retry }: ErrorPageProps) => (
	<main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center sm:px-6">
		<h1 className="text-3xl font-semibold">Something went wrong</h1>
		<p className="text-muted-foreground">
			The page could not be loaded. Please try again.
		</p>
		<Button type="button" onClick={retry}>
			Try again
		</Button>
	</main>
);

export default ErrorPage;
