import { z } from 'zod';

// Audience asks a question
export const askQuestionSchema = z.object({
  text: z
    .string({ error: 'Please type a question' })
    .trim()
    .min(3, 'Your question is too short')
    .max(300, 'Questions can be at most 300 characters'),
});

// Host moderates a question: change its status, pin/unpin it — or both
export const moderateQuestionSchema = z
  .object({
    status: z.enum(['visible', 'answered', 'hidden']).optional(),
    pinned: z.boolean().optional(),
  })
  .refine((data) => data.status !== undefined || data.pinned !== undefined, {
    message: 'Nothing to change',
  });