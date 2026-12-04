import type { Metadata } from 'next';
import { Suspense } from 'react';

import { requireTherapist } from '@/auth/session';
import { ClientsTable } from '@/components/clients';
import { PageHeader } from '@/components/layout';
import { Loader } from '@/components/ui/loader';
import { getClientsWithBookingCount } from '@/server/clients';

export const metadata: Metadata = { title: 'Clients' };

const ClientsList = async () => {
	await requireTherapist('/dashboard/clients');
	const clients = await getClientsWithBookingCount();

	return <ClientsTable clients={clients} />;
};

const ClientsPage = () => (
	<>
		<PageHeader title="Clients" />
		<Suspense fallback={<Loader />}>
			<ClientsList />
		</Suspense>
	</>
);

export default ClientsPage;
