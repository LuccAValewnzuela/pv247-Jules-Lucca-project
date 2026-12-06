import type { MetadataRoute } from 'next';

import { siteUrl } from '@/lib/site';

const robots = (): MetadataRoute.Robots => ({
	rules: {
		userAgent: '*',
		allow: '/',
		disallow: ['/api/', '/book', '/my-bookings', '/dashboard']
	},
	sitemap: `${siteUrl}/sitemap.xml`
});

export default robots;
