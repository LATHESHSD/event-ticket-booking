import { Router, Request, Response } from 'express';
import { z } from 'zod';
import * as eventService from '../services/eventService';
import { requireAuth, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

const createEventSchema = z.object({
  eventCode: z.string().min(1),
  name: z.string().min(1),
  venue: z.string().min(1),
  category: z.string().min(1),
  dateTime: z.string().datetime(),
  price: z.number().positive(),
  seats: z.number().int().positive(),
});

router.post(
  '/',
  requireAuth,
  requireAdmin,
  async (req: AuthRequest, res: Response) => {
    try {
      const validatedData = createEventSchema.parse(req.body);
      const event = await eventService.createEvent(validatedData);
      res.status(201).json(event);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.issues[0].message });
      }
      if (error.message === 'EVENT_CODE_EXISTS') {
        return res.status(409).json({ error: 'Event code already exists' });
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

router.get('/', async (req: Request, res: Response) => {
  try {
    const events = await eventService.getUpcomingEvents();
    res.status(200).json(events);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/search', async (req: Request, res: Response) => {
  try {
    // Cast query to any to avoid strict Express 5 type errors
    const events = await eventService.searchEvents(req.query as any);
    res.status(200).json(events);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    // Cast req.params.id to string
    const id = req.params.id as string;
    const event = await eventService.updateEvent(id, req.body);
    res.status(200).json(event);
  } catch (error: any) {
    if (error.message === 'EVENT_CODE_EXISTS') {
      return res.status(409).json({ error: 'Event code already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/:id', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    await eventService.deleteEvent(id);
    res.status(200).json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/:id/add-seats', requireAuth, requireAdmin, async (req: AuthRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const { seats } = req.body;
    
    if (!seats || seats <= 0) {
      return res.status(400).json({ error: 'Seats must be a positive number' });
    }
    
    const event = await eventService.addSeats(id, seats);
    res.status(200).json(event);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;