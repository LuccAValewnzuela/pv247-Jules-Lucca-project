'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { signOut } from '@/auth/client';

export const useLogout = () => {
	const router = useRouter();
	const [isPending, startTransition] = useTransition();

	const logout = () =>
		startTransition(async () => {
			await signOut({
				fetchOptions: {
					onSuccess: () => {
						toast.success('Logged out');
						router.push('/login');
						router.refresh();
					},
					onError: () => {
						toast.error('Logout failed. Please try again.');
					}
				}
			});
		});

	return { logout, isPending };
};
