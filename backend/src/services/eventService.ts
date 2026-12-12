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
export const getUpcomingEvents = async () => {
  return await prisma.event.findMany({
    where: {
      dateTime: { gt: new Date() }, // Only future events
    },
    orderBy: { dateTime: 'asc' },
  });
};

export const searchEvents = async (filters: any) => {
  const where: any = {
    dateTime: { gt: new Date() }, // Only upcoming
  };

  if (filters.name) where.name = { contains: filters.name };
  if (filters.venue) where.venue = { contains: filters.venue };
  if (filters.category) where.category = filters.category;
  
  if (filters.minPrice || filters.maxPrice) {
    where.price = {};
    if (filters.minPrice) where.price.gte = Number(filters.minPrice);
    if (filters.maxPrice) where.price.lte = Number(filters.maxPrice);
  }

  return await prisma.event.findMany({ where });
};

export const updateEvent = async (id: string, data: any) => {
  // If updating event code, ensure it's not taken by another event
  if (data.eventCode) {
    const existing = await prisma.event.findUnique({
      where: { eventCode: data.eventCode },
    });
    if (existing && existing.id !== id) {
      throw new Error('EVENT_CODE_EXISTS');
    }
  }

  if (data.dateTime) {
    data.dateTime = new Date(data.dateTime);
  }

  return await prisma.event.update({
    where: { id },
    data,
  });
};

export const deleteEvent = async (id: string) => {
  // Delete associated bookings first to prevent foreign key constraint errors
  await prisma.booking.deleteMany({ where: { eventId: id } });
  
  return await prisma.event.delete({
    where: { id },
  });
};

export const addSeats = async (id: string, seatsToAdd: number) => {
  return await prisma.event.update({
    where: { id },
    data: {
      seats: { increment: seatsToAdd },
    },
  });
};