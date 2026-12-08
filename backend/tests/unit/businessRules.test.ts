import { describe, expect, it } from 'vitest';
import { formatNominationId } from '../../src/utils/nominationId';
import {
  buildPaginationMeta,
  escapeRegex,
  parsePagination,
} from '../../src/utils/pagination';
import { createNominationSchema } from '../../src/validators/nomination.validator';
import { updateNominationStatusSchema } from '../../src/validators/admin.validator';

describe('Unit Tests: Utilities & Zod Validators', () => {
  it('formats nomination IDs with year and zero-padded sequence', () => {
    expect(formatNominationId(1)).toBe('OCAI-2026-0001');
    expect(formatNominationId(42)).toBe('OCAI-2026-0042');
    expect(formatNominationId(12345)).toBe('OCAI-2026-12345');
  });

  it('parses and clamps pagination parameters safely', () => {
    expect(parsePagination({})).toEqual({ page: 1, limit: 10, skip: 0 });
    expect(parsePagination({ page: '3', limit: '25' })).toEqual({
      page: 3,
      limit: 25,
      skip: 50,
    });
    expect(parsePagination({ page: '-5', limit: '500' })).toEqual({
      page: 1,
      limit: 100,
      skip: 0,
    });
    expect(buildPaginationMeta(2, 10, 25)).toEqual({
      page: 2,
      limit: 10,
      total: 25,
      totalPages: 3,
      hasNextPage: true,
      hasPrevPage: true,
    });
  });

  it('escapes regex metacharacters for safe search filtering', () => {
    expect(escapeRegex('AI+Tech (2026)?')).toBe('AI\\+Tech \\(2026\\)\\?');
  });

  it('requires parent/legal guardian details when ageGroup is 8-17', () => {
    const validBase = {
      nominationType: 'Someone',
      nomineeName: 'Aarav Patel',
      awardCategory: '507f1f77bcf86cd799439011',
      ageGroup: '8-17',
      mobile: '9820100111',
      email: 'aarav.patel@ocaiawards-demo.example',
      socialProfileUrl: 'https://github.com/aarav-demo',
      biography: 'Student robotics builder creating accessible classroom science kits.',
    };

    const missingGuardian = createNominationSchema.safeParse({ body: validBase });
    expect(missingGuardian.success).toBe(false);

    const longPhone = createNominationSchema.safeParse({
      body: {
        ...validBase,
        mobile: '98201001112',
        guardian: {
          fullName: 'Neha Patel',
          relationship: 'Mother',
          mobile: '9820100112',
          email: 'neha.patel@ocaiawards-demo.example',
        },
      },
    });
    expect(longPhone.success).toBe(false);

    const withGuardian = createNominationSchema.safeParse({
      body: {
        ...validBase,
        guardian: {
          fullName: 'Neha Patel',
          relationship: 'Mother',
          mobile: '9820100112',
          email: 'neha.patel@ocaiawards-demo.example',
        },
      },
    });
    expect(withGuardian.success).toBe(true);
  });

  it('requires admin remarks when rejecting a nomination', () => {
    const rejectWithoutRemarks = updateNominationStatusSchema.safeParse({
      params: { id: '507f1f77bcf86cd799439011' },
      body: { status: 'Rejected', adminRemarks: '' },
    });
    expect(rejectWithoutRemarks.success).toBe(false);

    const rejectWithRemarks = updateNominationStatusSchema.safeParse({
      params: { id: '507f1f77bcf86cd799439011' },
      body: {
        status: 'Rejected',
        adminRemarks: 'Please attach a publicly accessible project portfolio URL.',
      },
    });
    expect(rejectWithRemarks.success).toBe(true);
  });
});
