import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import eventRoutes from './routes/events';
import eventBookingRoutes from './routes/eventBookings';
import bookingRoutes from './routes/bookings';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
// Mount event booking routes specifically for POST /api/events/:id/book
app.use('/api/events', eventBookingRoutes); 
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

export default app;
const PORT = process.env.PORT || 3000;

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
}