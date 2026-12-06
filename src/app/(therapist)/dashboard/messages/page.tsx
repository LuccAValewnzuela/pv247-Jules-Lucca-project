import type { Metadata } from 'next';
import { Suspense } from 'react';

import { requireTherapist } from '@/auth/session';
import { MarkHandledButton } from '@/components/contact';
import { PageHeader } from '@/components/layout';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader } from '@/components/ui/loader';
import { formatPragueDateTime } from '@/lib/availability';
import { getContactMessages } from '@/server/contact-messages';

export const metadata: Metadata = { title: 'Messages' };

const MessagesList = async () => {
	await requireTherapist('/dashboard/messages');
	const messages = await getContactMessages();

	if (messages.length === 0) {
		return (
			<p className="text-muted-foreground rounded-xl border border-dashed p-6 text-sm">
				No messages yet.
			</p>
		);
	}

	return (
		<ul className="flex flex-col gap-4">
			{messages.map(message => (
				<li key={message.id}>
					<Card>
						<CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2">
							<div className="flex flex-col gap-1">
								<CardTitle>{message.name}</CardTitle>
								<a
									href={`mailto:${message.email}`}
									className="text-muted-foreground text-sm underline"
								>
									{message.email}
								</a>
							</div>
							<div className="flex items-center gap-2">
								<span className="text-muted-foreground text-xs">
									{formatPragueDateTime(message.createdAt)}
								</span>
								{message.handledAt ? (
									<Badge
										variant="secondary"
										className="bg-muted text-muted-foreground"
									>
										Handled
									</Badge>
								) : (
									<Badge className="bg-primary/15 text-primary">New</Badge>
								)}
							</div>
						</CardHeader>
						<CardContent className="flex flex-col gap-4">
							<p className="text-sm whitespace-pre-wrap">{message.message}</p>
							{!message.handledAt && (
								<div className="flex justify-end">
									<MarkHandledButton messageId={message.id} />
								</div>
							)}
						</CardContent>
					</Card>
				</li>
			))}
		</ul>
	);
};

const MessagesPage = () => (
	<>
		<PageHeader title="Messages" />
		<Suspense fallback={<Loader />}>
			<MessagesList />
		</Suspense>
	</>
);

export default MessagesPage;
