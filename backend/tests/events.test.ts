import request from 'supertest';
import app from '../src/app';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-for-dev';

// Generate a fake Admin token for testing
const adminToken = jwt.sign({ userId: 'admin-id', role: 'ADMIN' }, JWT_SECRET);
const userToken = jwt.sign({ userId: 'user-id', role: 'USER' }, JWT_SECRET);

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
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(validEvent); // Same eventCode as above
    
    expect(res.status).toBe(409);
    expect(res.body.error).toContain('Event code already exists');
  });
});