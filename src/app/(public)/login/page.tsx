import type { Metadata } from 'next';
import { Suspense } from 'react';

import { getSession, safeCallbackUrl } from '@/auth/session';
import { GoogleLoginButton } from '@/components/auth/google-login-button';
import { LoginToast } from '@/components/auth/login-toast';
import { LogoutButton } from '@/components/auth/logout-button';
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle
} from '@/components/ui/card';
import { Loader } from '@/components/ui/loader';

export const metadata: Metadata = {
	title: 'Log in',
	description:
		'Log in with your Google account to book and manage your sessions.'
};

type LoginContentProps = Pick<PageProps<'/login'>, 'searchParams'>;

const Login = async ({ searchParams }: LoginContentProps) => {
	const { callbackUrl, error } = await searchParams;
	const session = await getSession();

	return (
		<>
			{error && (
				<LoginToast type="error" message="Login failed. Please try again." />
			)}

			{session ? (
				<>
					{callbackUrl && (
						<LoginToast
							type="warning"
							message="Your account doesn't have access to this page."
						/>
					)}
					<CardHeader>
						<CardTitle>You are logged in</CardTitle>
						<CardDescription>
							As <strong>{session.user.email}</strong> ({session.user.role}).
						</CardDescription>
					</CardHeader>
					<CardFooter>
						<LogoutButton />
					</CardFooter>
				</>
			) : (
				<>
					<CardHeader>
						<CardTitle>Welcome</CardTitle>
						<CardDescription>
							Log in to book a session and manage your bookings.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<GoogleLoginButton callbackUrl={safeCallbackUrl(callbackUrl)} />
					</CardContent>
				</>
			)}
		</>
	);
};

const LoginPage = ({ searchParams }: PageProps<'/login'>) => (
	<div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center">
		<h1 className="sr-only">Log in</h1>
		<Card>
			<Suspense fallback={<Loader />}>
				<Login searchParams={searchParams} />
			</Suspense>
		</Card>
	</div>
);

export default LoginPage;
