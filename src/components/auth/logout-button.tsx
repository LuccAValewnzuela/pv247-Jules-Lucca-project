'use client';

import { Button } from '@/components/ui/button';

import { useLogout } from './use-logout';

export const LogoutButton = () => {
	const { logout, isPending } = useLogout();

	return (
		<Button
			type="button"
			variant="outline"
			disabled={isPending}
			onClick={logout}
		>
			{isPending ? 'Logging out...' : 'Log out'}
		</Button>
	);
};
