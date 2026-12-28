import { z } from 'zod';

// Host creates a poll
export const createPollSchema = z.object({
  question: z
    .string({ error: 'Please type a poll question' })
    .trim()
    .min(3, 'The poll question is too short')
    .max(200, 'The poll question can be at most 200 characters'),
  options: z
    .array(
      z
        .string()
        .trim()
        .min(1, 'Options cannot be empty')
        .max(80, 'Options can be at most 80 characters'),
      { error: 'Please add the options' }
    )
    .min(2, 'A poll needs at least 2 options')
    .max(6, 'A poll can have at most 6 options')
    .refine(
      (options) => new Set(options.map((o) => o.toLowerCase())).size === options.length,
      'Each option must be different'
    ),
});

// Audience votes: which poll, and which option (by position: 0, 1, 2…)
export const pollVoteSchema = z.object({
  pollId: z.string({ error: 'Missing poll' }),
  option: z.number({ error: 'Please pick an option' }).int().min(0).max(5),
});