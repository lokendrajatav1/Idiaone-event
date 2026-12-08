import { FilterQuery } from 'mongoose';
import { AwardCategory } from '../models/AwardCategory';
import {
  AgeGroup,
  IGuardianInfo,
  INomination,
  Nomination,
  NominationStatus,
  NominationType,
} from '../models/Nomination';
import { AppError } from '../utils/AppError';
import { generateNextNominationId } from '../utils/nominationId';
import {
  buildPaginationMeta,
  escapeRegex,
  parsePagination,
} from '../utils/pagination';
import { getUserNominationQuota } from './auth.service';

const MAX_DISTINCT_CATEGORIES = 2;

export interface SubmitNominationInput {
  nominationType: NominationType;
  nomineeName: string;
  awardCategory: string;
  ageGroup: AgeGroup;
  mobile: string;
  email: string;
  socialProfileUrl: string;
  biography: string;
  guardian?: IGuardianInfo;
}

export async function submitNomination(
  userId: string,
  input: SubmitNominationInput
) {
  const award = await AwardCategory.findById(input.awardCategory);
  if (!award) {
    throw new AppError(404, 'AWARD_NOT_FOUND', 'Selected award category does not exist.');
  }

  if (!award.isActive) {
    throw new AppError(
      400,
      'AWARD_INACTIVE',
      'Nominations are closed because this award category is currently inactive.'
    );
  }

  // Rule: Prevent duplicate nomination by the same user in the same category
  const existingUserCategoryNomination = await Nomination.findOne({
    submittedBy: userId,
    awardCategory: award._id,
  });

  if (existingUserCategoryNomination) {
    throw new AppError(
      409,
      'DUPLICATE_NOMINATION',
      'You have already submitted a nomination in this award category.'
    );
  }

  // Rule: Prevent duplicate nominee email within the same award category
  const normalizedEmail = input.email.toLowerCase().trim();
  const existingNomineeInCategory = await Nomination.findOne({
    awardCategory: award._id,
    email: normalizedEmail,
  });

  if (existingNomineeInCategory) {
    throw new AppError(
      409,
      'DUPLICATE_NOMINEE_IN_CATEGORY',
      'This nominee email has already been nominated in the selected award category.'
    );
  }

  // Rule: A registered user can nominate in a maximum of two distinct award categories
  const distinctCategories = await Nomination.distinct('awardCategory', {
    submittedBy: userId,
  });

  if (distinctCategories.length >= MAX_DISTINCT_CATEGORIES) {
    throw new AppError(
      400,
      'CATEGORY_LIMIT_EXCEEDED',
      'You have reached the maximum limit of two distinct award categories per user.'
    );
  }

  // Rule: Parent/legal guardian information required when age group is 8-17 years
  if (input.ageGroup === '8-17') {
    if (
      !input.guardian ||
      !input.guardian.fullName ||
      !input.guardian.relationship ||
      !input.guardian.mobile ||
      !input.guardian.email
    ) {
      throw new AppError(
        400,
        'GUARDIAN_REQUIRED',
        'Parent or legal guardian information is required when age group is 8-17 years.'
      );
    }
  }

  const nominationId = await generateNextNominationId();

  const created = await Nomination.create({
    nominationId,
    submittedBy: userId,
    awardCategory: award._id,
    nominationType: input.nominationType,
    nomineeName: input.nomineeName,
    ageGroup: input.ageGroup,
    mobile: input.mobile,
    email: normalizedEmail,
    socialProfileUrl: input.socialProfileUrl,
    biography: input.biography,
    guardian: input.ageGroup === '8-17' ? input.guardian : undefined,
    status: 'Pending',
  });

  const populated = await Nomination.findById(created._id).populate(
    'awardCategory',
    'title slug track eligibilityCriteria isActive'
  );

  const quota = await getUserNominationQuota(userId);

  return {
    nomination: populated,
    quota,
  };
}

export async function getUserNominations(
  userId: string,
  query: {
    page?: string;
    limit?: string;
    search?: string;
    status?: NominationStatus;
  }
) {
  const { page, limit, skip } = parsePagination(query);
  const filter: FilterQuery<INomination> = { submittedBy: userId };

  if (query.status) {
    filter.status = query.status;
  }

  if (query.search && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
    const matchingAwards = await AwardCategory.find({ title: regex }).select('_id');
    const matchingAwardIds = matchingAwards.map((a) => a._id);

    filter.$or = [
      { nominationId: regex },
      { nomineeName: regex },
      { email: regex },
      ...(matchingAwardIds.length > 0
        ? [{ awardCategory: { $in: matchingAwardIds } }]
        : []),
    ];
  }

  const [nominations, total, quota] = await Promise.all([
    Nomination.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('awardCategory', 'title slug track eligibilityCriteria isActive'),
    Nomination.countDocuments(filter),
    getUserNominationQuota(userId),
  ]);

  return {
    nominations,
    quota,
    meta: buildPaginationMeta(page, limit, total),
  };
}
