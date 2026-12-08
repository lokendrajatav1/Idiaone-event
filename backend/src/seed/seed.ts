import { connectDatabase, disconnectDatabase } from '../config/db';
import { AwardCategory } from '../models/AwardCategory';
import { Counter } from '../models/Counter';
import { Nomination } from '../models/Nomination';
import { RevokedToken } from '../models/RevokedToken';
import { User } from '../models/User';
import {
  SAMPLE_AWARDS,
  SAMPLE_NOMINATIONS,
  SAMPLE_USERS,
} from './sampleData';

export async function runSeed() {
  await Promise.all([
    User.deleteMany({}),
    AwardCategory.deleteMany({}),
    Nomination.deleteMany({}),
    Counter.deleteMany({}),
    RevokedToken.deleteMany({}),
  ]);

  const createdUsers = [];
  for (const userData of SAMPLE_USERS) {
    const user = await User.create({
      fullName: userData.fullName,
      email: userData.email,
      mobile: userData.mobile,
      passwordHash: userData.password,
      role: userData.role,
    });
    createdUsers.push(user);
  }

  const userByEmail = new Map(createdUsers.map((u) => [u.email, u]));
  const adminUser = createdUsers.find((u) => u.role === 'admin');

  const createdAwards = [];
  for (const awardData of SAMPLE_AWARDS) {
    const award = await AwardCategory.create({
      ...awardData,
      createdBy: adminUser?._id || null,
    });
    createdAwards.push(award);
  }

  const awardBySlug = new Map(createdAwards.map((a) => [a.slug, a]));

  for (const nomData of SAMPLE_NOMINATIONS) {
    const submitter = userByEmail.get(nomData.submittedByEmail);
    const award = awardBySlug.get(nomData.awardSlug);
    if (!submitter || !award) continue;

    await Nomination.create({
      nominationId: nomData.nominationId,
      submittedBy: submitter._id,
      awardCategory: award._id,
      nominationType: nomData.nominationType,
      nomineeName: nomData.nomineeName,
      ageGroup: nomData.ageGroup,
      mobile: nomData.mobile,
      email: nomData.email,
      socialProfileUrl: nomData.socialProfileUrl,
      biography: nomData.biography,
      guardian: nomData.guardian,
      status: nomData.status,
      adminRemarks: nomData.adminRemarks,
      reviewedBy: nomData.status !== 'Pending' ? adminUser?._id || null : null,
      reviewedAt: nomData.status !== 'Pending' ? new Date() : null,
    });
  }

  await Counter.create({
    key: 'ocai_nomination_2026',
    seq: SAMPLE_NOMINATIONS.length,
  });

  return {
    users: createdUsers.length,
    awards: createdAwards.length,
    nominations: SAMPLE_NOMINATIONS.length,
  };
}

async function main() {
  try {
    await connectDatabase();
    const summary = await runSeed();
    console.log('[Seed] Successfully seeded fictional OCAI Awards 2026 data:', summary);
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    console.error('[Seed] Failed:', error);
    await disconnectDatabase();
    process.exit(1);
  }
}

if (require.main === module) {
  void main();
}
