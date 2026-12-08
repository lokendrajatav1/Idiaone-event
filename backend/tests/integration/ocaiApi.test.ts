import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { connectDatabase, disconnectDatabase } from '../../src/config/db';
import { AwardCategory } from '../../src/models/AwardCategory';
import { Counter } from '../../src/models/Counter';
import { Nomination } from '../../src/models/Nomination';
import { RevokedToken } from '../../src/models/RevokedToken';
import { User } from '../../src/models/User';

let mongoServer: MongoMemoryServer;
const app = createApp();

describe('Integration Tests: OCAI Awards 2026 REST API & Business Logic', () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDatabase(mongoServer.getUri());
  });

  afterAll(async () => {
    await disconnectDatabase();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  beforeEach(async () => {
    await Promise.all([
      User.deleteMany({}),
      AwardCategory.deleteMany({}),
      Nomination.deleteMany({}),
      Counter.deleteMany({}),
      RevokedToken.deleteMany({}),
    ]);
  });

  async function createTestAdminAndAwards() {
    const admin = await User.create({
      fullName: 'Test Admin',
      email: 'admin@test-ocai.example',
      mobile: '9820100001',
      passwordHash: 'Admin@2026',
      role: 'admin',
    });

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'admin@test-ocai.example',
      password: 'Admin@2026',
    });

    const adminToken = loginRes.body.data.token as string;

    const awards = await AwardCategory.create([
      {
        title: 'AI Innovation Award',
        slug: 'ai-innovation-award',
        track: 'Technology',
        description: 'Recognizes outstanding AI builders and applied research.',
        eligibilityCriteria: 'Open to builders 18+ with deployed projects.',
        isActive: true,
        createdBy: admin._id,
      },
      {
        title: 'Youth Changemaker Award',
        slug: 'youth-changemaker-award',
        track: 'Youth',
        description: 'Recognizes young innovators creating positive social change.',
        eligibilityCriteria: 'Ages 8-17 with verified parent/guardian consent.',
        isActive: true,
        createdBy: admin._id,
      },
      {
        title: 'Green Sustainability Award',
        slug: 'green-sustainability-award',
        track: 'Social Impact',
        description: 'Recognizes climate and environmental leadership.',
        eligibilityCriteria: 'Open to all age groups with 12+ months impact.',
        isActive: true,
        createdBy: admin._id,
      },
      {
        title: 'Archived Print Honor',
        slug: 'archived-print-honor',
        track: 'Creative',
        description: 'Inactive award category for testing visibility rules.',
        eligibilityCriteria: 'Inactive in 2026.',
        isActive: false,
        createdBy: admin._id,
      },
    ]);

    return { admin, adminToken, awards };
  }

  it('reports healthy database connection on GET /api/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.database).toBe('connected');
  });

  it('registers, logs in, checks profile, and revokes token on logout', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      fullName: 'Priya Demo',
      email: 'priya@test-ocai.example',
      mobile: '9820100010',
      password: 'Password123',
      role: 'admin', // Must be ignored and forced to customer
    });

    expect(regRes.status).toBe(201);
    expect(regRes.body.success).toBe(true);
    expect(regRes.body.data.user.role).toBe('customer');
    expect(regRes.body.data.user.passwordHash).toBeUndefined();

    const dupReg = await request(app).post('/api/auth/register').send({
      fullName: 'Priya Demo',
      email: 'priya@test-ocai.example',
      mobile: '9820100010',
      password: 'Password123',
    });
    expect(dupReg.status).toBe(409);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'priya@test-ocai.example',
      password: 'Password123',
    });
    expect(loginRes.status).toBe(200);
    const token = loginRes.body.data.token as string;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.quota.maxCategories).toBe(2);

    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${token}`);
    expect(logoutRes.status).toBe(200);

    const afterLogoutRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(afterLogoutRes.status).toBe(401);
  });

  it('fetches only active award categories with server-side search, filter, and pagination', async () => {
    await createTestAdminAndAwards();

    const res = await request(app).get('/api/awards?page=1&limit=2');
    expect(res.status).toBe(200);
    expect(res.body.data.awards).toHaveLength(2);
    expect(res.body.meta).toMatchObject({
      page: 1,
      limit: 2,
      total: 3, // Excludes inactive category
      totalPages: 2,
    });

    const filteredRes = await request(app).get('/api/awards?search=Youth&track=Youth');
    expect(filteredRes.status).toBe(200);
    expect(filteredRes.body.data.awards).toHaveLength(1);
    expect(filteredRes.body.data.awards[0].title).toBe('Youth Changemaker Award');
  });

  it('enforces all nomination business rules on the backend', async () => {
    const { awards } = await createTestAdminAndAwards();
    const [aiAward, youthAward, greenAward, inactiveAward] = awards;

    const regRes = await request(app).post('/api/auth/register').send({
      fullName: 'Rohan Demo',
      email: 'rohan@test-ocai.example',
      mobile: '9820100020',
      password: 'Password123',
    });
    const userToken = regRes.body.data.token as string;

    // 1. Minor (8-17) without guardian must fail
    const minorFail = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        nominationType: 'Someone',
        nomineeName: 'Mira Demo',
        awardCategory: youthAward._id.toString(),
        ageGroup: '8-17',
        mobile: '9820100021',
        email: 'mira@test-ocai.example',
        socialProfileUrl: 'https://github.com/mira-demo',
        biography: 'Young student building solar sensors for school gardens.',
      });
    expect(minorFail.status).toBe(400);

    // 2. Minor (8-17) WITH guardian succeeds and gets OCAI-2026-0001
    const firstSuccess = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        nominationType: 'Someone',
        nomineeName: 'Mira Demo',
        awardCategory: youthAward._id.toString(),
        ageGroup: '8-17',
        mobile: '9820100021',
        email: 'mira@test-ocai.example',
        socialProfileUrl: 'https://github.com/mira-demo',
        biography: 'Young student building solar sensors for school gardens.',
        guardian: {
          fullName: 'Rohan Demo',
          relationship: 'Father',
          mobile: '9820100020',
          email: 'rohan@test-ocai.example',
        },
      });
    expect(firstSuccess.status).toBe(201);
    expect(firstSuccess.body.data.nomination.nominationId).toBe('OCAI-2026-0001');
    expect(firstSuccess.body.data.nomination.status).toBe('Pending');

    // 3. Duplicate nomination in the same category must fail
    const duplicateSameCat = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        nominationType: 'Self',
        nomineeName: 'Rohan Demo',
        awardCategory: youthAward._id.toString(),
        ageGroup: '26-35',
        mobile: '9820100020',
        email: 'rohan@test-ocai.example',
        socialProfileUrl: 'https://linkedin.com/in/rohan-demo',
        biography: 'Trying to submit a second nomination in the same category.',
      });
    expect(duplicateSameCat.status).toBe(409);

    // 4. Inactive category must fail
    const inactiveRes = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        nominationType: 'Self',
        nomineeName: 'Rohan Demo',
        awardCategory: inactiveAward._id.toString(),
        ageGroup: '26-35',
        mobile: '9820100020',
        email: 'rohan@test-ocai.example',
        socialProfileUrl: 'https://linkedin.com/in/rohan-demo',
        biography: 'Trying to nominate into an inactive archived award category.',
      });
    expect(inactiveRes.status).toBe(400);

    // 5. Second distinct category succeeds (OCAI-2026-0002)
    const secondSuccess = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        nominationType: 'Self',
        nomineeName: 'Rohan Demo',
        awardCategory: aiAward._id.toString(),
        ageGroup: '26-35',
        mobile: '9820100020',
        email: 'rohan@test-ocai.example',
        socialProfileUrl: 'https://linkedin.com/in/rohan-demo',
        biography: 'Engineer building open-source telemetry pipelines for healthcare.',
      });
    expect(secondSuccess.status).toBe(201);
    expect(secondSuccess.body.data.nomination.nominationId).toBe('OCAI-2026-0002');
    expect(secondSuccess.body.data.quota.remainingCategories).toBe(0);

    // 6. Third distinct category must fail (Max 2 categories per user)
    const thirdCategoryFail = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        nominationType: 'Self',
        nomineeName: 'Rohan Demo',
        awardCategory: greenAward._id.toString(),
        ageGroup: '26-35',
        mobile: '9820100020',
        email: 'rohan@test-ocai.example',
        socialProfileUrl: 'https://linkedin.com/in/rohan-demo',
        biography: 'Trying to exceed the maximum two distinct award categories limit.',
      });
    expect(thirdCategoryFail.status).toBe(400);
    expect(thirdCategoryFail.body.code).toBe('CATEGORY_LIMIT_EXCEEDED');

    // 7. Customer fetches own nominations
    const myRes = await request(app)
      .get('/api/nominations/me')
      .set('Authorization', `Bearer ${userToken}`);
    expect(myRes.status).toBe(200);
    expect(myRes.body.data.nominations).toHaveLength(2);
  });

  it('enforces RBAC and full admin dashboard, nominations, awards, and users flows', async () => {
    const { adminToken, awards } = await createTestAdminAndAwards();

    const customerReg = await request(app).post('/api/auth/register').send({
      fullName: 'Ananya Customer',
      email: 'ananya@test-ocai.example',
      mobile: '9820100030',
      password: 'Password123',
    });
    const customerToken = customerReg.body.data.token as string;
    const customerId = customerReg.body.data.user._id as string;

    // Customer cannot access admin routes
    const forbidden = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(forbidden.status).toBe(403);

    const nomRes = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        nominationType: 'Self',
        nomineeName: 'Ananya Customer',
        awardCategory: awards[0]._id.toString(),
        ageGroup: '18-25',
        mobile: '9820100030',
        email: 'ananya@test-ocai.example',
        socialProfileUrl: 'https://linkedin.com/in/ananya-demo',
        biography: 'Designed accessible assistive tools for regional classrooms.',
      });
    const nomMongoId = nomRes.body.data.nomination._id as string;

    // Admin dashboard stats
    const dashRes = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.summary).toMatchObject({
      totalRegisteredUsers: 1,
      totalNominations: 1,
      pendingNominations: 1,
      acceptedNominations: 0,
      rejectedNominations: 0,
    });

    // Admin reviews nomination
    const acceptRes = await request(app)
      .patch(`/api/admin/nominations/${nomMongoId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        status: 'Accepted',
        adminRemarks: 'Shortlisted for OCAI 2026 Jury Final Round.',
      });
    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.data.nomination.status).toBe('Accepted');

    // Admin creates & updates award category
    const createAwardRes = await request(app)
      .post('/api/admin/awards')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Civic Tech Champion',
        track: 'Technology',
        description: 'Honors digital public infrastructure builders across cities.',
        eligibilityCriteria: 'Must be an active open civic platform launched in 2025-2026.',
        isActive: true,
      });
    expect(createAwardRes.status).toBe(201);
    const createdAwardId = createAwardRes.body.data.award._id as string;

    const patchAwardRes = await request(app)
      .patch(`/api/admin/awards/${createdAwardId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false });
    expect(patchAwardRes.status).toBe(200);
    expect(patchAwardRes.body.data.award.isActive).toBe(false);

    // Admin user management: list + detail with nominations
    const usersRes = await request(app)
      .get('/api/admin/users?search=Ananya')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(usersRes.status).toBe(200);
    expect(usersRes.body.data.users).toHaveLength(1);
    expect(usersRes.body.data.users[0].nominationCount).toBe(1);

    const userDetailRes = await request(app)
      .get(`/api/admin/users/${customerId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(userDetailRes.status).toBe(200);
    expect(userDetailRes.body.data.nominations).toHaveLength(1);
    expect(userDetailRes.body.data.nominations[0].nominationId).toBe('OCAI-2026-0001');
  });
});
