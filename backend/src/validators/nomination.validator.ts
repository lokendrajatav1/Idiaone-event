import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;
const phoneRegex = /^\d{10}$/;

export const ageGroups = ['8-17', '18-25', '26-35', '36-50', '50+'] as const;

const guardianSchema = z.object({
  fullName: z
    .string({ required_error: 'Parent/guardian full name is required' })
    .trim()
    .min(2, 'Guardian full name must be at least 2 characters')
    .max(100),
  relationship: z
    .string({ required_error: 'Relationship to nominee is required' })
    .trim()
    .min(2, 'Relationship must be at least 2 characters')
    .max(50),
  mobile: z
    .string({ required_error: 'Parent/guardian mobile number is required' })
    .trim()
    .regex(phoneRegex, 'Please provide a valid 10-digit guardian mobile number'),
  email: z
    .string({ required_error: 'Parent/guardian email is required' })
    .trim()
    .email('Please provide a valid guardian email address')
    .transform((v) => v.toLowerCase()),
});

export const createNominationSchema = z.object({
  body: z
    .object({
      nominationType: z.enum(['Self', 'Someone'], {
        required_error: 'Nomination type (Self or Someone) is required',
      }),
      nomineeName: z
        .string({ required_error: 'Nominee name is required' })
        .trim()
        .min(2, 'Nominee name must be at least 2 characters')
        .max(120),
      awardCategory: z
        .string({ required_error: 'Award category is required' })
        .regex(objectIdRegex, 'Invalid award category ID'),
      ageGroup: z.enum(ageGroups, {
        required_error: 'Age group is required',
      }),
      mobile: z
        .string({ required_error: 'Mobile number is required' })
        .trim()
        .regex(phoneRegex, 'Please provide a valid 10-digit nominee mobile number'),
      email: z
        .string({ required_error: 'Email address is required' })
        .trim()
        .email('Please provide a valid nominee email address')
        .transform((v) => v.toLowerCase()),
      socialProfileUrl: z
        .string({ required_error: 'Social media profile URL is required' })
        .trim()
        .url('Please provide a valid URL for the social media profile')
        .refine(
          (val) => /^https?:\/\//i.test(val),
          'Social profile URL must begin with http:// or https://'
        ),
      biography: z
        .string({ required_error: 'Introduction or short biography is required' })
        .trim()
        .min(20, 'Biography must be at least 20 characters')
        .max(2000, 'Biography cannot exceed 2000 characters'),
      guardian: guardianSchema.optional(),
    })
    .superRefine((data, ctx) => {
      if (data.ageGroup === '8-17' && !data.guardian) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['guardian'],
          message:
            'Parent or legal guardian information is required when age group is 8-17 years',
        });
      }
    }),
});

export const listMyNominationsQuerySchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional(),
    search: z.string().trim().max(100).optional(),
    status: z.enum(['Pending', 'Accepted', 'Rejected']).optional(),
  }),
});
