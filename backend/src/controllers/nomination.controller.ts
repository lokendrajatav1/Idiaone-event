import { NextFunction, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import * as nominationService from '../services/nomination.service';
import { sendSuccess } from '../utils/apiResponse';

export async function createNomination(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await nominationService.submitNomination(req.user!.id, req.body);
    sendSuccess(res, 201, 'Nomination submitted successfully', result);
  } catch (error) {
    next(error);
  }
}

export async function getMyNominations(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await nominationService.getUserNominations(
      req.user!.id,
      req.query as Parameters<typeof nominationService.getUserNominations>[1]
    );
    sendSuccess(
      res,
      200,
      'Your nominations fetched successfully',
      { nominations: result.nominations, quota: result.quota },
      result.meta
    );
  } catch (error) {
    next(error);
  }
}
