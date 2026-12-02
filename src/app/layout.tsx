import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';

import { SiteHeader } from '@/components/layout';
import { Toaster } from '@/components/ui/sonner';

import './globals.css';

const geistSans = Geist({
	variable: '--font-geist-sans',
	subsets: ['latin']
});

const geistMono = Geist_Mono({
	variable: '--font-geist-mono',
	subsets: ['latin']
});

export const metadata: Metadata = {
	title: {
		default: 'Therapist Booking',
		template: '%s | Therapist Booking'
	},
	description:
		'Book therapy sessions online — browse availability, choose a session type and format, and manage your bookings.'
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
	return (
		<html
			lang="en"
			className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
		>
			<body className="flex min-h-full flex-col">
				<SiteHeader />
				{children}
				<Toaster richColors />
			</body>
		</html>
	);
}
