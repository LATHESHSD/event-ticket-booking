import request from 'supertest';
import app from '../src/app';

describe('POST /api/auth/register', () => {
  it('should reject duplicate email registration', async () => {
    // Ensure the user exists first
    await request(app).post('/api/auth/register').send({
      email: 'duplicate@example.com',
      password: 'Password123',
    });

    // Try to register the same user again
    const res = await request(app).post('/api/auth/register').send({
      email: 'duplicate@example.com',
      password: 'Password123',
    });
    
    expect(res.status).toBe(409);
    expect(res.body.error).toBe('Email already exists');
  });

  it('should login an existing user successfully', async () => {
    // First, register a user
    await request(app).post('/api/auth/register').send({
      email: 'login@example.com',
      password: 'Password123',
    });

    // Then, try to login
    const res = await request(app).post('/api/auth/login').send({
      email: 'login@example.com',
      password: 'Password123',
    });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe('login@example.com');
  });

  it('should reject login with wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'login@example.com',
      password: 'WrongPassword',
    });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid credentials');
  });
});