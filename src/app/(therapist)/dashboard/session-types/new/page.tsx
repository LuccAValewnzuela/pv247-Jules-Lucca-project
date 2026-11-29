import type { Metadata } from 'next';
import { Suspense } from 'react';

import { requireTherapist } from '@/auth/session';
import { PageHeader } from '@/components/layout';
import { SessionTypeForm } from '@/components/session-types';
import { Card, CardContent } from '@/components/ui/card';
import { Loader } from '@/components/ui/loader';

export const metadata: Metadata = { title: 'New session type' };

const NewSessionType = async () => {
	await requireTherapist('/dashboard/session-types/new');
	return (
		<Card className="max-w-xl">
			<CardContent>
				<SessionTypeForm />
			</CardContent>
		</Card>
	);
};

const NewSessionTypePage = () => (
	<>
		<PageHeader title="New session type" />
		<Suspense fallback={<Loader />}>
			<NewSessionType />
		</Suspense>
	</>
);

export default NewSessionTypePage;
