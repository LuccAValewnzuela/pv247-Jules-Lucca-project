'use client';

import { Ellipsis, Pencil, Power, PowerOff } from 'lucide-react';
import Link from 'next/link';
import { useTransition } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { SessionType } from '@/db/schema';
import { toggleSessionTypeActive } from '@/server/session-type-actions';

type SessionTypeActionsProps = {
	sessionType: Pick<SessionType, 'id' | 'name' | 'isActive'>;
};

export const SessionTypeActions = ({
	sessionType
}: SessionTypeActionsProps) => {
	const [pending, startTransition] = useTransition();

	const toggleActive = () =>
		startTransition(async () => {
			const formData = new FormData();
			formData.set('id', sessionType.id);

			const { message } = await toggleSessionTypeActive({}, formData);
			if (message) {
				toast.error(message);
				return;
			}
			toast.success(
				`${sessionType.name} ${sessionType.isActive ? 'deactivated' : 'activated'}`
			);
		});

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button
					variant="ghost"
					size="icon"
					disabled={pending}
					aria-label={`Actions for ${sessionType.name}`}
				>
					<Ellipsis />
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end">
				<DropdownMenuItem asChild>
					<Link href={`/dashboard/session-types/${sessionType.id}`}>
						<Pencil />
						Edit
					</Link>
				</DropdownMenuItem>
				<DropdownMenuItem
					variant={sessionType.isActive ? 'destructive' : 'default'}
					onSelect={toggleActive}
				>
					{sessionType.isActive ? <PowerOff /> : <Power />}
					{sessionType.isActive ? 'Deactivate' : 'Activate'}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
};
