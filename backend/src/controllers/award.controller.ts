import { NextFunction, Request, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import * as awardService from '../services/award.service';
import { sendSuccess } from '../utils/apiResponse';

export async function getPublicAwards(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await awardService.listPublicAwards(
      req.query as Parameters<typeof awardService.listPublicAwards>[0]
    );
    sendSuccess(
      res,
      200,
      'Award categories fetched successfully',
      { awards: result.awards, tracks: result.tracks },
      result.meta
    );
  } catch (error) {
    next(error);
  }
}

export async function getAdminAwards(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await awardService.listAdminAwards(
      req.query as Parameters<typeof awardService.listAdminAwards>[0]
    );
    sendSuccess(
      res,
      200,
      'All award categories fetched successfully',
      { awards: result.awards, tracks: result.tracks },
      result.meta
    );
  } catch (error) {
    next(error);
  }
}

export async function createAward(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const award = await awardService.createAwardCategory(req.body, req.user!.id);
    sendSuccess(res, 201, 'Award category created successfully', { award });
  } catch (error) {
    next(error);
  }
}

export async function updateAward(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const award = await awardService.updateAwardCategory(req.params.id, req.body);
    sendSuccess(res, 200, 'Award category updated successfully', { award });
  } catch (error) {
    next(error);
  }
}
