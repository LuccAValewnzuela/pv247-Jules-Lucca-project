import 'server-only';
import { desc } from 'drizzle-orm';

import { db } from '@/db/client';
import { contactMessages } from '@/db/schema';

export const getContactMessages = async () =>
	db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
