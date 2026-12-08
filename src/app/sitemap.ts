import type { MetadataRoute } from 'next';

import { siteUrl } from '@/lib/site';

const publicPaths = ['', '/pricing', '/blog', '/contact', '/login'];

const sitemap = (): MetadataRoute.Sitemap =>
	publicPaths.map(path => ({ url: `${siteUrl}${path}` }));

export default sitemap;
