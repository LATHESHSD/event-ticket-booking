import { Router, Response } from 'express';
import * as bookingService from '../services/bookingService';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();

router.get('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const bookings = await bookingService.getUserBookings(userId);
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/:id/cancel', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const bookingId = req.params.id as string;
    const userId = req.user!.userId;

    const booking = await bookingService.cancelBooking(userId, bookingId);
    res.status(200).json(booking);
  } catch (error: any) {
    if (error.message === 'BOOKING_NOT_FOUND') return res.status(404).json({ error: 'Booking not found' });
    if (error.message === 'UNAUTHORIZED') return res.status(403).json({ error: 'Unauthorized' });
    if (error.message === 'ALREADY_CANCELLED') return res.status(400).json({ error: 'Booking is already cancelled' });
    if (error.message === 'EVENT_ALREADY_STARTED') return res.status(400).json({ error: 'Cannot cancel after event has started' });
    
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;