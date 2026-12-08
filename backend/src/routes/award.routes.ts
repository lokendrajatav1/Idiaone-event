import { Router } from 'express';
import * as awardController from '../controllers/award.controller';
import { validate } from '../middleware/validate.middleware';
import { listAwardsQuerySchema } from '../validators/award.validator';

const router = Router();

router.get('/', validate(listAwardsQuerySchema), awardController.getPublicAwards);

export default router;
