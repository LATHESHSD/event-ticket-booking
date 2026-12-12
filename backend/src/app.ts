import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import eventRoutes from './routes/events'; // <-- Add this

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes); // <-- Add this

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

export default app;