import { PrismaClient } from '../generated/prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import 'dotenv/config';

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

export const bookTickets = async (userId: string, eventId: string, tickets: number) => {
  // 1. Validate ticket count
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new Error('INVALID_TICKET_COUNT');
  }

  // 2. Find the event
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) {
    throw new Error('EVENT_NOT_FOUND');
  }

  // 3. Check if event is in the past
  if (new Date(event.dateTime) < new Date()) {
    throw new Error('EVENT_IN_PAST');
  }

  // 4. Check seat availability
  if (tickets > event.seats) {
    throw new Error('NOT_ENOUGH_SEATS');
  }

  // 5. Create booking and decrease seats in a transaction
  const totalPrice = event.price * tickets;

  const booking = await prisma.$transaction(async (tx) => {
    // Decrease seats
    await tx.event.update({
      where: { id: eventId },
      data: { seats: { decrement: tickets } },
    });

    // Create booking record
    return await tx.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        totalPrice,
        status: 'CONFIRMED',
      },
    });
  });

  return booking;
};

export const getUserBookings = async (userId: string) => {
  return await prisma.booking.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { bookedAt: 'desc' },
  });
};

export const cancelBooking = async (userId: string, bookingId: string) => {
  // 1. Find the booking
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { event: true },
  });

  if (!booking) {
    throw new Error('BOOKING_NOT_FOUND');
  }

  // 2. Check ownership
  if (booking.userId !== userId) {
    throw new Error('UNAUTHORIZED');
  }

  // 3. Check if already cancelled
  if (booking.status === 'CANCELLED') {
    throw new Error('ALREADY_CANCELLED');
  }

  // 4. Check if event has already started
  if (new Date(booking.event.dateTime) < new Date()) {
    throw new Error('EVENT_ALREADY_STARTED');
  }

  // 5. Cancel booking and refund seats in a transaction
  const cancelledBooking = await prisma.$transaction(async (tx) => {
    // Refund seats
    await tx.event.update({
      where: { id: booking.eventId },
      data: { seats: { increment: booking.tickets } },
    });

    // Mark as cancelled
    return await tx.booking.update({
      where: { id: bookingId },
      data: { status: 'CANCELLED' },
    });
  });

  return cancelledBooking;
};