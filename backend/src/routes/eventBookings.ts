import { Router, Response } from 'express';
import * as bookingService from '../services/bookingService';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router({ mergeParams: true });

router.post('/:id/book', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const eventId = req.params.id as string;
    const { tickets } = req.body;
    const userId = req.user!.userId;

    const booking = await bookingService.bookTickets(userId, eventId, tickets);
    res.status(201).json(booking);
  } catch (error: any) {
    if (error.message === 'INVALID_TICKET_COUNT') return res.status(400).json({ error: 'Tickets must be at least 1' });
    if (error.message === 'EVENT_NOT_FOUND') return res.status(404).json({ error: 'Event not found' });
    if (error.message === 'EVENT_IN_PAST') return res.status(400).json({ error: 'Cannot book past events' });
    if (error.message === 'NOT_ENOUGH_SEATS') return res.status(400).json({ error: 'Not enough seats available' });
    
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;