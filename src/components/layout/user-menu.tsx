'use client';

import { LogOut } from 'lucide-react';

import { useLogout } from '@/components/auth/use-logout';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

type UserMenuProps = {
	name: string;
	email: string;
	image?: string | null;
};

const initials = (name: string) =>
	name
		.split(' ')
		.map(part => part[0])
		.join('')
		.slice(0, 2)
		.toUpperCase();

export const UserMenu = ({ name, email, image }: UserMenuProps) => {
	const { logout, isPending } = useLogout();

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button
					variant="ghost"
					size="icon"
					className="rounded-full"
					aria-label="Account menu"
				>
					<Avatar className="size-8">
						{image && <AvatarImage src={image} alt="" />}
						<AvatarFallback>{initials(name)}</AvatarFallback>
					</Avatar>
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-56">
				<DropdownMenuLabel className="flex flex-col">
					<span className="text-foreground">{name}</span>
					<span className="text-muted-foreground truncate text-xs font-normal">
						{email}
					</span>
				</DropdownMenuLabel>
				<DropdownMenuSeparator />
				<DropdownMenuItem disabled={isPending} onSelect={logout}>
					<LogOut />
					{isPending ? 'Logging out...' : 'Log out'}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
};
