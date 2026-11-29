import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { requireTherapist } from '@/auth/session';
import { PageHeader } from '@/components/layout';
import { SessionTypeForm } from '@/components/session-types';
import { Card, CardContent } from '@/components/ui/card';
import { Loader } from '@/components/ui/loader';
import { getSessionTypeById } from '@/server/session-types';

export const metadata: Metadata = { title: 'Edit session type' };

type UpdateSessionTypeProps = Pick<
	PageProps<'/dashboard/session-types/[id]'>,
	'params'
>;

const UpdateSessionType = async ({ params }: UpdateSessionTypeProps) => {
	await requireTherapist('/dashboard/session-types');

	const { id } = await params;
	const sessionType = await getSessionTypeById(id);

	if (!sessionType) notFound();

	return (
		<Card className="max-w-xl">
			<CardContent>
				<SessionTypeForm sessionType={sessionType} />
			</CardContent>
		</Card>
	);
};

const UpdateSessionTypePage = ({
	params
}: PageProps<'/dashboard/session-types/[id]'>) => (
	<>
		<PageHeader title="Edit session type" />
		<Suspense fallback={<Loader />}>
			<UpdateSessionType params={params} />
		</Suspense>
	</>
);

export default UpdateSessionTypePage;
