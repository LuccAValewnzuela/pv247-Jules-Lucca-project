import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { requireTherapist } from '@/auth/session';
import {
	ClientBookingsCard,
	ClientContactCard,
	ClientNotesCard
} from '@/components/clients';
import { PageHeader } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Loader } from '@/components/ui/loader';
import { toPragueDateKey } from '@/lib/bookings';
import { getClientDetail } from '@/server/clients';

export const metadata: Metadata = { title: 'Client' };

type ClientDetailProps = Pick<PageProps<'/dashboard/clients/[id]'>, 'params'>;

const ClientDetail = async ({ params }: ClientDetailProps) => {
	await requireTherapist('/dashboard/clients');

	const { id } = await params;
	const client = await getClientDetail(id);

	if (!client) notFound();

	return (
		<>
			<PageHeader title={client.name}>
				<Button asChild variant="outline">
					<Link href="/dashboard/clients">All clients</Link>
				</Button>
			</PageHeader>
			<ClientContactCard client={client} />
			<ClientBookingsCard bookings={client.bookings} />
			<ClientNotesCard
				clientId={client.id}
				notes={client.notes}
				today={toPragueDateKey(new Date())}
			/>
		</>
	);
};

const ClientDetailPage = ({ params }: PageProps<'/dashboard/clients/[id]'>) => (
	<Suspense fallback={<Loader />}>
		<ClientDetail params={params} />
	</Suspense>
);

export default ClientDetailPage;
