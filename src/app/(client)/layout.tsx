import { PageContainer } from '@/components/layout';

const Layout = ({ children }: LayoutProps<'/'>) => (
	<PageContainer>{children}</PageContainer>
);

export default Layout;
