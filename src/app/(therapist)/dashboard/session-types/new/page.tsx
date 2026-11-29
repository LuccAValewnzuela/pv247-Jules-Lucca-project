import type { Metadata } from 'next';
import { Suspense } from 'react';

import { requireTherapist } from '@/auth/session';
import { PageHeader } from '@/components/layout';
import { SessionTypeForm } from '@/components/session-types';
import { Loader } from '@/components/ui/loader';

export const metadata: Metadata = { title: 'New session type' };

const NewSessionType = async () => {
	await requireTherapist('/dashboard/session-types/new');
	return <SessionTypeForm />;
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
