import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const listAwardsQuerySchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    search: z.string().trim().max(100).optional(),
    track: z.string().trim().max(60).optional(),
    isActive: z.enum(['true', 'false']).optional(),
    sortBy: z.enum(['title', 'createdAt', 'track']).optional(),
    sortOrder: z.enum(['asc', 'desc']).optional(),
  }),
});

export const createAwardSchema = z.object({
  body: z.object({
    title: z
      .string({ required_error: 'Award title is required' })
      .trim()
      .min(3, 'Award title must be at least 3 characters')
      .max(120, 'Award title cannot exceed 120 characters'),
    track: z
      .string()
      .trim()
      .min(2, 'Track must be at least 2 characters')
      .max(60)
      .optional()
      .default('General'),
    description: z
      .string({ required_error: 'Award description is required' })
      .trim()
      .min(10, 'Description must be at least 10 characters')
      .max(2000, 'Description cannot exceed 2000 characters'),
    eligibilityCriteria: z
      .string({ required_error: 'Eligibility criteria is required' })
      .trim()
      .min(10, 'Eligibility criteria must be at least 10 characters')
      .max(2000, 'Eligibility criteria cannot exceed 2000 characters'),
    isActive: z.boolean().optional().default(true),
  }),
});

export const updateAwardSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid award category ID'),
  }),
  body: z
    .object({
      title: z.string().trim().min(3).max(120).optional(),
      track: z.string().trim().min(2).max(60).optional(),
      description: z.string().trim().min(10).max(2000).optional(),
      eligibilityCriteria: z.string().trim().min(10).max(2000).optional(),
      isActive: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided to update the award category',
    }),
});
