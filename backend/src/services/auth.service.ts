import { Nomination } from '../models/Nomination';
import { RevokedToken } from '../models/RevokedToken';
import { User } from '../models/User';
import { AppError } from '../utils/AppError';
import { hashToken, signAuthToken, verifyAuthToken } from '../utils/jwt';

const MAX_DISTINCT_CATEGORIES = 2;

export async function getUserNominationQuota(userId: string) {
  const distinctCategories = await Nomination.distinct('awardCategory', {
    submittedBy: userId,
  });
  const usedCategories = distinctCategories.length;
  return {
    usedCategories,
    maxCategories: MAX_DISTINCT_CATEGORIES,
    remainingCategories: Math.max(0, MAX_DISTINCT_CATEGORIES - usedCategories),
    nominatedCategoryIds: distinctCategories.map((id) => id.toString()),
  };
}

export async function registerUser(input: {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
}) {
  const existing = await User.findOne({ email: input.email.toLowerCase() });
  if (existing) {
    throw new AppError(
      409,
      'EMAIL_ALREADY_EXISTS',
      'An account with this email address already exists.'
    );
  }

  const user = await User.create({
    fullName: input.fullName,
    email: input.email.toLowerCase(),
    mobile: input.mobile,
    passwordHash: input.password,
    role: 'customer',
  });

  const token = signAuthToken({
    sub: user._id.toString(),
    role: user.role,
    email: user.email,
  });

  return {
    user: user.toJSON(),
    token,
  };
}

export async function loginUser(input: { email: string; password: string }) {
  const user = await User.findOne({ email: input.email.toLowerCase() }).select(
    '+passwordHash'
  );

  if (!user) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new AppError(
      403,
      'ACCOUNT_DISABLED',
      'This account has been deactivated. Please contact support.'
    );
  }

  const isPasswordValid = await user.comparePassword(input.password);
  if (!isPasswordValid) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  }

  const token = signAuthToken({
    sub: user._id.toString(),
    role: user.role,
    email: user.email,
  });

  const quota = await getUserNominationQuota(user._id.toString());

  return {
    user: user.toJSON(),
    token,
    quota,
  };
}

export async function logoutUser(token: string) {
  const payload = verifyAuthToken(token);
  const tokenHash = hashToken(token);
  const expiresAt = payload.exp
    ? new Date(payload.exp * 1000)
    : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await RevokedToken.updateOne(
    { tokenHash },
    { $setOnInsert: { tokenHash, expiresAt } },
    { upsert: true }
  );
}

export async function getCurrentUserProfile(userId: string) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(404, 'USER_NOT_FOUND', 'User not found.');
  }
  const quota = await getUserNominationQuota(userId);
  return {
    user: user.toJSON(),
    quota,
  };
}
