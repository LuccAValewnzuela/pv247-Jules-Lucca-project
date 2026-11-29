import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { requireTherapist } from '@/auth/session';
import { PageHeader } from '@/components/layout';
import { SessionTypesTable } from '@/components/session-types';
import { Button } from '@/components/ui/button';
import { Loader } from '@/components/ui/loader';
import { getSessionTypes } from '@/server/session-types';

export const metadata: Metadata = { title: 'Session types' };

const SessionTypesList = async () => {
	await requireTherapist('/dashboard/session-types');
	const sessionTypes = await getSessionTypes();

	return <SessionTypesTable sessionTypes={sessionTypes} />;
};

const SessionTypesPage = () => (
	<>
		<PageHeader
			title="Session types"
			description="What clients can book, with its duration and price."
		>
			<Button asChild>
				<Link href="/dashboard/session-types/new">New session type</Link>
			</Button>
		</PageHeader>
		<Suspense fallback={<Loader />}>
			<SessionTypesList />
		</Suspense>
	</>
);

export default SessionTypesPage;
