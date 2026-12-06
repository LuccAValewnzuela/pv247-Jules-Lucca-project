import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { fetch as undiciFetch } from 'undici';

import * as schema from './schema';

const url = process.env.DATABASE_URL;

if (!url) {
	throw new Error(
		'DATABASE_URL is not set - copy .env.example to .env.local and fill it in.'
	);
}

const remote = /^(libsql|https?):/.test(url);

const client = createClient({
	url,
	...(process.env.DATABASE_AUTH_TOKEN && {
		authToken: process.env.DATABASE_AUTH_TOKEN
	}),
	...(remote && { fetch: undiciFetch })
});

export const db = drizzle({ client, schema });
