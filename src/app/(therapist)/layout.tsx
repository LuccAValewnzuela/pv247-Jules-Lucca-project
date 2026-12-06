import type { Metadata } from 'next';

export const metadata: Metadata = {
	robots: { index: false, follow: false }
};

const Layout = ({ children }: LayoutProps<'/'>) => (
	<main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
		{children}
	</main>
);

export default Layout;
