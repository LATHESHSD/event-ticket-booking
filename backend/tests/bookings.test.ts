import request from 'supertest';
import app from '../src/app';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import 'dotenv/config';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-dev';

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

describe('Bookings API', () => {
  let eventId: string;
  let bookingId: string;
  let userToken: string;
  let adminToken: string;

  beforeEach(async () => {
    // 1. Clean DB
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany(); // Need to clear users too

    // 2. Create actual users in the DB
    const adminUser = await prisma.user.create({
      data: { email: 'admin@test.com', password: 'password', role: 'ADMIN' }
    });
    const normalUser = await prisma.user.create({
      data: { email: 'user@test.com', password: 'password', role: 'USER' }
    });

    // 3. Generate tokens with REAL user IDs
    adminToken = jwt.sign({ userId: adminUser.id, role: 'ADMIN' }, JWT_SECRET);
    userToken = jwt.sign({ userId: normalUser.id, role: 'USER' }, JWT_SECRET);

    // 4. Create a base event
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'BOOK-001',
        name: 'Booking Test',
        venue: 'Venue',
        category: 'concert',
        dateTime: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
        price: 100,
        seats: 10,
      });
    eventId = res.body.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/events/:id/book', () => {
    it('should book tickets successfully and decrease seats', async () => {
      const res = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      expect(res.status).toBe(201);
      expect(res.body.totalPrice).toBe(200); // 100 * 2
      expect(res.body.status).toBe('CONFIRMED');

      // Check if seats decreased
      const eventRes = await request(app).get('/api/events');
      expect(eventRes.body[0].seats).toBe(8); // 10 - 2
    });

    it('should reject booking with 0 or negative tickets', async () => {
      const res = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 0 });

      expect(res.status).toBe(400);
    });

    it('should reject booking if tickets exceed available seats', async () => {
      const res = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 11 }); // Only 10 available

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('should return the logged-in user bookings', async () => {
      // Create a booking first
      await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].status).toBe('CONFIRMED');
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    beforeEach(async () => {
      // Create a booking for cancellation tests
      const res = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });
      bookingId = res.body.id;
    });

    it('should cancel a booking and refund seats', async () => {
      const res = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('CANCELLED');

      // Check if seats were refunded
      const eventRes = await request(app).get('/api/events');
      expect(eventRes.body[0].seats).toBe(10); // Original 10
    });

    it('should prevent double cancellation', async () => {
      // Cancel once
      await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      // Try to cancel again
      const res = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(400);
      expect(res.body.error).toContain('already cancelled');
    });
  });
});