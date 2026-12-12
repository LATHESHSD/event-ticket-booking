import { PrismaClient } from '../generated/prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import 'dotenv/config';

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

export const createEvent = async (data: {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  price: number;
  seats: number;
}) => {
  // Check for unique event code explicitly for a clear error message
  const existingEvent = await prisma.event.findUnique({
    where: { eventCode: data.eventCode },
  });

  if (existingEvent) {
    throw new Error('EVENT_CODE_EXISTS');
  }

  const event = await prisma.event.create({
    data: {
      ...data,
      dateTime: new Date(data.dateTime),
    },
  });

  return event;
};