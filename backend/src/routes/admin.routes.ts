import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';
import * as awardController from '../controllers/award.controller';
import { authorize, protect } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  adminNominationsQuerySchema,
  adminUsersQuerySchema,
  objectIdParamSchema,
  updateNominationStatusSchema,
} from '../validators/admin.validator';
import {
  createAwardSchema,
  listAwardsQuerySchema,
  updateAwardSchema,
} from '../validators/award.validator';

const router = Router();

router.use(protect, authorize('admin'));

// Dashboard overview statistics
router.get('/dashboard', adminController.getDashboard);

// Nomination management
router.get(
  '/nominations',
  validate(adminNominationsQuerySchema),
  adminController.getAllNominations
);
router.patch(
  '/nominations/:id/status',
  validate(updateNominationStatusSchema),
  adminController.reviewNominationStatus
);

// Award management
router.get('/awards', validate(listAwardsQuerySchema), awardController.getAdminAwards);
router.post('/awards', validate(createAwardSchema), awardController.createAward);
router.patch('/awards/:id', validate(updateAwardSchema), awardController.updateAward);

// User management
router.get('/users', validate(adminUsersQuerySchema), adminController.getUsers);
router.get('/users/:id', validate(objectIdParamSchema), adminController.getUserDetail);

export default router;
