import mongoose, { FilterQuery } from 'mongoose';
import { AwardCategory } from '../models/AwardCategory';
import {
  AgeGroup,
  INomination,
  Nomination,
  NominationStatus,
  NominationType,
} from '../models/Nomination';
import { IUser, User } from '../models/User';
import { AppError } from '../utils/AppError';
import { UserRole } from '../utils/jwt';
import {
  buildPaginationMeta,
  escapeRegex,
  parsePagination,
} from '../utils/pagination';
import { getUserNominationQuota } from './auth.service';

export async function getAdminDashboardStats() {
  const [
    totalRegisteredUsers,
    totalAllUsers,
    totalNominations,
    pendingNominations,
    acceptedNominations,
    rejectedNominations,
    totalAwards,
    activeAwards,
    recentNominations,
    categoryBreakdown,
  ] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    User.countDocuments(),
    Nomination.countDocuments(),
    Nomination.countDocuments({ status: 'Pending' }),
    Nomination.countDocuments({ status: 'Accepted' }),
    Nomination.countDocuments({ status: 'Rejected' }),
    AwardCategory.countDocuments(),
    AwardCategory.countDocuments({ isActive: true }),
    Nomination.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('awardCategory', 'title track')
      .populate('submittedBy', 'fullName email'),
    Nomination.aggregate([
      {
        $group: {
          _id: '$awardCategory',
          total: { $sum: 1 },
          pending: {
            $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] },
          },
          accepted: {
            $sum: { $cond: [{ $eq: ['$status', 'Accepted'] }, 1, 0] },
          },
          rejected: {
            $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] },
          },
        },
      },
      {
        $lookup: {
          from: 'awardcategories',
          localField: '_id',
          foreignField: '_id',
          as: 'award',
        },
      },
      { $unwind: { path: '$award', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          awardCategoryId: '$_id',
          title: { $ifNull: ['$award.title', 'Unknown Category'] },
          total: 1,
          pending: 1,
          accepted: 1,
          rejected: 1,
        },
      },
      { $sort: { total: -1 } },
    ]),
  ]);

  return {
    summary: {
      totalRegisteredUsers,
      totalAllUsers,
      totalNominations,
      pendingNominations,
      acceptedNominations,
      rejectedNominations,
      totalAwards,
      activeAwards,
    },
    recentNominations,
    categoryBreakdown,
  };
}

export async function listAllNominations(query: {
  page?: string;
  limit?: string;
  search?: string;
  status?: NominationStatus;
  awardCategory?: string;
  ageGroup?: AgeGroup;
  nominationType?: NominationType;
  sortBy?: 'createdAt' | 'nomineeName' | 'status' | 'nominationId';
  sortOrder?: 'asc' | 'desc';
}) {
  const { page, limit, skip } = parsePagination(query);
  const filter: FilterQuery<INomination> = {};

  if (query.status) filter.status = query.status;
  if (query.awardCategory) filter.awardCategory = query.awardCategory;
  if (query.ageGroup) filter.ageGroup = query.ageGroup;
  if (query.nominationType) filter.nominationType = query.nominationType;

  if (query.search && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
    const [matchingAwards, matchingUsers] = await Promise.all([
      AwardCategory.find({ title: regex }).select('_id'),
      User.find({ $or: [{ fullName: regex }, { email: regex }] }).select('_id'),
    ]);

    filter.$or = [
      { nominationId: regex },
      { nomineeName: regex },
      { email: regex },
      { mobile: regex },
      ...(matchingAwards.length > 0
        ? [{ awardCategory: { $in: matchingAwards.map((a) => a._id) } }]
        : []),
      ...(matchingUsers.length > 0
        ? [{ submittedBy: { $in: matchingUsers.map((u) => u._id) } }]
        : []),
    ];
  }

  const sortField = query.sortBy || 'createdAt';
  const sortDirection = query.sortOrder === 'asc' ? 1 : -1;

  const [nominations, total] = await Promise.all([
    Nomination.find(filter)
      .sort({ [sortField]: sortDirection })
      .skip(skip)
      .limit(limit)
      .populate('awardCategory', 'title slug track isActive')
      .populate('submittedBy', 'fullName email mobile')
      .populate('reviewedBy', 'fullName email'),
    Nomination.countDocuments(filter),
  ]);

  return {
    nominations,
    meta: buildPaginationMeta(page, limit, total),
  };
}

export async function updateNominationStatus(
  nominationId: string,
  adminId: string,
  input: {
    status: 'Accepted' | 'Rejected';
    adminRemarks?: string;
  }
) {
  const nomination = await Nomination.findById(nominationId);
  if (!nomination) {
    throw new AppError(404, 'NOMINATION_NOT_FOUND', 'Nomination record not found.');
  }

  nomination.status = input.status;
  nomination.adminRemarks = (input.adminRemarks || '').trim();
  nomination.reviewedBy = new mongoose.Types.ObjectId(adminId);
  nomination.reviewedAt = new Date();

  await nomination.save();

  return Nomination.findById(nomination._id)
    .populate('awardCategory', 'title slug track isActive')
    .populate('submittedBy', 'fullName email mobile')
    .populate('reviewedBy', 'fullName email');
}

export async function listRegisteredUsers(query: {
  page?: string;
  limit?: string;
  search?: string;
  role?: UserRole;
}) {
  const { page, limit, skip } = parsePagination(query);
  const filter: FilterQuery<IUser> = {};

  if (query.role) {
    filter.role = query.role;
  }

  if (query.search && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ fullName: regex }, { email: regex }, { mobile: regex }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  const userIds = users.map((u) => u._id);
  const nominationStats = userIds.length
    ? await Nomination.aggregate([
        { $match: { submittedBy: { $in: userIds } } },
        {
          $group: {
            _id: '$submittedBy',
            nominationCount: { $sum: 1 },
            distinctCategories: { $addToSet: '$awardCategory' },
            pendingCount: {
              $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] },
            },
            acceptedCount: {
              $sum: { $cond: [{ $eq: ['$status', 'Accepted'] }, 1, 0] },
            },
            rejectedCount: {
              $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] },
            },
          },
        },
      ])
    : [];

  const statsMap = new Map(
    nominationStats.map((stat) => [
      stat._id.toString(),
      {
        nominationCount: stat.nominationCount as number,
        distinctCategoriesCount: (stat.distinctCategories as unknown[]).length,
        pendingCount: stat.pendingCount as number,
        acceptedCount: stat.acceptedCount as number,
        rejectedCount: stat.rejectedCount as number,
      },
    ])
  );

  const enrichedUsers = users.map((user) => {
    const { passwordHash: _removed, __v: _v, ...safeUser } = user as typeof user & {
      passwordHash?: string;
      __v?: number;
    };
    const stats = statsMap.get(user._id.toString()) || {
      nominationCount: 0,
      distinctCategoriesCount: 0,
      pendingCount: 0,
      acceptedCount: 0,
      rejectedCount: 0,
    };
    return {
      ...safeUser,
      ...stats,
    };
  });

  return {
    users: enrichedUsers,
    meta: buildPaginationMeta(page, limit, total),
  };
}

export async function getUserDetailWithNominations(userId: string) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'Registered user not found.');
  }

  const [nominations, quota] = await Promise.all([
    Nomination.find({ submittedBy: user._id })
      .sort({ createdAt: -1 })
      .populate('awardCategory', 'title slug track isActive eligibilityCriteria')
      .populate('reviewedBy', 'fullName email'),
    getUserNominationQuota(user._id.toString()),
  ]);

  return {
    user: user.toJSON(),
    quota,
    nominations,
  };
}
