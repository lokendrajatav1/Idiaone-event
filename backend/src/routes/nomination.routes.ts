import { Router } from 'express';
import * as nominationController from '../controllers/nomination.controller';
import { authorize, protect } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createNominationSchema,
  listMyNominationsQuerySchema,
} from '../validators/nomination.validator';

const router = Router();

router.use(protect, authorize('customer', 'admin'));

router.post('/', validate(createNominationSchema), nominationController.createNomination);
router.get('/me', validate(listMyNominationsQuerySchema), nominationController.getMyNominations);

export default router;
