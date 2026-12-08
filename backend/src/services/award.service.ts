import { FilterQuery } from 'mongoose';
import { AwardCategory, IAwardCategory } from '../models/AwardCategory';
import { Nomination } from '../models/Nomination';
import { AppError } from '../utils/AppError';
import {
  buildPaginationMeta,
  escapeRegex,
  parsePagination,
} from '../utils/pagination';

function toSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function listPublicAwards(query: {
  page?: string;
  limit?: string;
  search?: string;
  track?: string;
  sortBy?: 'title' | 'createdAt' | 'track';
  sortOrder?: 'asc' | 'desc';
}) {
  const { page, limit, skip } = parsePagination(query);
  const filter: FilterQuery<IAwardCategory> = { isActive: true };

  if (query.track && query.track.toLowerCase() !== 'all') {
    filter.track = new RegExp(`^${escapeRegex(query.track.trim())}$`, 'i');
  }

  if (query.search && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [
      { title: regex },
      { description: regex },
      { eligibilityCriteria: regex },
      { track: regex },
    ];
  }

  const sortField = query.sortBy || 'title';
  const sortDirection = query.sortOrder === 'desc' ? -1 : 1;

  const [items, total, tracks] = await Promise.all([
    AwardCategory.find(filter)
      .sort({ [sortField]: sortDirection })
      .skip(skip)
      .limit(limit),
    AwardCategory.countDocuments(filter),
    AwardCategory.distinct('track', { isActive: true }),
  ]);

  return {
    awards: items,
    tracks: tracks.sort(),
    meta: buildPaginationMeta(page, limit, total),
  };
}

export async function listAdminAwards(query: {
  page?: string;
  limit?: string;
  search?: string;
  track?: string;
  isActive?: 'true' | 'false';
  sortBy?: 'title' | 'createdAt' | 'track';
  sortOrder?: 'asc' | 'desc';
}) {
  const { page, limit, skip } = parsePagination(query);
  const filter: FilterQuery<IAwardCategory> = {};

  if (query.isActive === 'true') filter.isActive = true;
  if (query.isActive === 'false') filter.isActive = false;

  if (query.track && query.track.toLowerCase() !== 'all') {
    filter.track = new RegExp(`^${escapeRegex(query.track.trim())}$`, 'i');
  }

  if (query.search && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [
      { title: regex },
      { description: regex },
      { eligibilityCriteria: regex },
      { track: regex },
    ];
  }

  const sortField = query.sortBy || 'createdAt';
  const sortDirection = query.sortOrder === 'asc' ? 1 : -1;

  const [awards, total, tracks] = await Promise.all([
    AwardCategory.find(filter)
      .sort({ [sortField]: sortDirection })
      .skip(skip)
      .limit(limit)
      .lean(),
    AwardCategory.countDocuments(filter),
    AwardCategory.distinct('track'),
  ]);

  const awardIds = awards.map((a) => a._id);
  const nominationCounts = awardIds.length
    ? await Nomination.aggregate([
        { $match: { awardCategory: { $in: awardIds } } },
        { $group: { _id: '$awardCategory', count: { $sum: 1 } } },
      ])
    : [];

  const countMap = new Map<string, number>(
    nominationCounts.map((row) => [row._id.toString(), row.count])
  );

  const enrichedAwards = awards.map((award) => ({
    ...award,
    nominationCount: countMap.get(award._id.toString()) || 0,
  }));

  return {
    awards: enrichedAwards,
    tracks: tracks.sort(),
    meta: buildPaginationMeta(page, limit, total),
  };
}

export async function createAwardCategory(
  input: {
    title: string;
    track?: string;
    description: string;
    eligibilityCriteria: string;
    isActive?: boolean;
  },
  adminId: string
) {
  const slug = toSlug(input.title);
  const existing = await AwardCategory.findOne({
    $or: [{ title: new RegExp(`^${escapeRegex(input.title)}$`, 'i') }, { slug }],
  });

  if (existing) {
    throw new AppError(
      409,
      'AWARD_ALREADY_EXISTS',
      'An award category with this title already exists.'
    );
  }

  const award = await AwardCategory.create({
    title: input.title,
    slug,
    track: input.track || 'General',
    description: input.description,
    eligibilityCriteria: input.eligibilityCriteria,
    isActive: input.isActive ?? true,
    createdBy: adminId,
  });

  return award;
}

export async function updateAwardCategory(
  id: string,
  input: {
    title?: string;
    track?: string;
    description?: string;
    eligibilityCriteria?: string;
    isActive?: boolean;
  }
) {
  const award = await AwardCategory.findById(id);
  if (!award) {
    throw new AppError(404, 'AWARD_NOT_FOUND', 'Award category not found.');
  }

  if (input.title && input.title.toLowerCase() !== award.title.toLowerCase()) {
    const slug = toSlug(input.title);
    const conflict = await AwardCategory.findOne({
      _id: { $ne: award._id },
      $or: [{ title: new RegExp(`^${escapeRegex(input.title)}$`, 'i') }, { slug }],
    });
    if (conflict) {
      throw new AppError(
        409,
        'AWARD_ALREADY_EXISTS',
        'Another award category already uses this title.'
      );
    }
    award.title = input.title;
    award.slug = slug;
  }

  if (input.track !== undefined) award.track = input.track;
  if (input.description !== undefined) award.description = input.description;
  if (input.eligibilityCriteria !== undefined) {
    award.eligibilityCriteria = input.eligibilityCriteria;
  }
  if (input.isActive !== undefined) award.isActive = input.isActive;

  await award.save();
  return award;
}
