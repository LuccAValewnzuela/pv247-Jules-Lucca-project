import type { Metadata } from 'next';

import { ContactForm } from '@/components/contact';
import { PageHeader } from '@/components/layout';
import { Card, CardContent } from '@/components/ui/card';

export const metadata: Metadata = {
	title: 'Contact',
	description:
		'Send a message to ask a question before booking a session. I reply by email.'
};

const ContactPage = () => (
	<>
		<PageHeader title="Contact" />
		<p className="text-muted-foreground max-w-2xl">
			A question before booking? Send me a message and I will reply by email.
		</p>
		<Card className="max-w-xl">
			<CardContent>
				<ContactForm />
			</CardContent>
		</Card>
	</>
);

export default ContactPage;
