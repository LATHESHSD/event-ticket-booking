import { Router, Response } from 'express';
import { z } from 'zod';
import * as eventService from '../services/eventService';
import { requireAuth, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();

const createEventSchema = z.object({
  eventCode: z.string().min(1),
  name: z.string().min(1),
  venue: z.string().min(1),
  category: z.string().min(1),
  dateTime: z.string().datetime(), // Expects ISO string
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

export default router;