import 'server-only';
import { desc, isNull } from 'drizzle-orm';

import { db } from '@/db/client';
import { contactMessages } from '@/db/schema';

export const getContactMessages = async () =>
	db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));

export const getNewMessagesCount = async () =>
	db.$count(contactMessages, isNull(contactMessages.handledAt));
