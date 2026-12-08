import { z } from 'zod';
import { ageGroups } from './nomination.validator';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const objectIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid resource ID'),
  }),
});

export const adminNominationsQuerySchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    search: z.string().trim().max(100).optional(),
    status: z.enum(['Pending', 'Accepted', 'Rejected']).optional(),
    awardCategory: z.string().regex(objectIdRegex, 'Invalid award category ID').optional(),
    ageGroup: z.enum(ageGroups).optional(),
    nominationType: z.enum(['Self', 'Someone']).optional(),
    sortBy: z.enum(['createdAt', 'nomineeName', 'status', 'nominationId']).optional(),
    sortOrder: z.enum(['asc', 'desc']).optional(),
  }),
});

export const updateNominationStatusSchema = z.object({
  params: z.object({
    id: z.string().regex(objectIdRegex, 'Invalid nomination ID'),
  }),
  body: z
    .object({
      status: z.enum(['Accepted', 'Rejected'], {
        required_error: 'Status must be Accepted or Rejected',
      }),
      adminRemarks: z.string().trim().max(1000).optional().default(''),
    })
    .superRefine((data, ctx) => {
      if (data.status === 'Rejected' && data.adminRemarks.trim().length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['adminRemarks'],
          message: 'Admin remarks are required when rejecting a nomination',
        });
      }
    }),
});

export const adminUsersQuerySchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    search: z.string().trim().max(100).optional(),
    role: z.enum(['customer', 'admin']).optional(),
  }),
});
