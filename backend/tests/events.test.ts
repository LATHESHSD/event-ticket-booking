import request from 'supertest';
import app from '../src/app';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import 'dotenv/config';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-dev';

// Generate fake tokens for testing
const adminToken = jwt.sign({ userId: 'admin-id', role: 'ADMIN' }, JWT_SECRET);
const userToken = jwt.sign({ userId: 'user-id', role: 'USER' }, JWT_SECRET);

// Initialize Prisma for DB cleanup
const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

describe('Events API', () => {
  beforeEach(async () => {
    // Wipe the database before every test to ensure a clean slate
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/events', () => {
    const validEvent = {
      eventCode: 'CONCERT-001',
      name: 'Rock Concert',
      venue: 'Stadium',
      category: 'concert',
      dateTime: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
      price: 100,
      seats: 50,
    };

    it('should reject unauthenticated requests', async () => {
      const res = await request(app).post('/api/events').send(validEvent);
      expect(res.status).toBe(401);
    });

    it('should reject non-admin users', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send(validEvent);
      expect(res.status).toBe(403);
    });

    it('should allow admin to create an event', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validEvent);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.eventCode).toBe('CONCERT-001');
    });

    it('should reject duplicate event codes', async () => {
      // Create the first event
      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validEvent);

      // Try to create it again
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validEvent);

      expect(res.status).toBe(409);
      expect(res.body.error).toContain('Event code already exists');
    });
  });

  describe('Event Management API', () => {
    let createdEventId: string;

    beforeEach(async () => {
      // Create a base event to test against
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'TEST-001',
          name: 'Test Event',
          venue: 'Test Venue',
          category: 'conference',
          dateTime: new Date(Date.now() + 86400000).toISOString(),
          price: 50,
          seats: 100,
        });
      createdEventId = res.body.id;
    });

    it('GET /api/events - should list upcoming events', async () => {
      const res = await request(app).get('/api/events');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
    });

    it('GET /api/events/search - should filter by category', async () => {
      const res = await request(app).get('/api/events/search?category=conference');
      expect(res.status).toBe(200);
      expect(res.body[0].category).toBe('conference');
    });

    it('PUT /api/events/:id - should allow admin to update event', async () => {
      const res = await request(app)
        .put(`/api/events/${createdEventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Updated Name' });
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Updated Name');
    });

    it('POST /api/events/:id/add-seats - should allow admin to add seats', async () => {
      const res = await request(app)
        .post(`/api/events/${createdEventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });
      expect(res.status).toBe(200);
      expect(res.body.seats).toBe(150); // 100 original + 50
    });

    it('DELETE /api/events/:id - should allow admin to delete event', async () => {
      const res = await request(app)
        .delete(`/api/events/${createdEventId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
    });
  });
});