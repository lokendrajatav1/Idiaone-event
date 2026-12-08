import { NextFunction, Request, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import * as adminService from '../services/admin.service';
import { sendSuccess } from '../utils/apiResponse';

export async function getDashboard(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const dashboard = await adminService.getAdminDashboardStats();
    sendSuccess(res, 200, 'Admin dashboard statistics fetched successfully', dashboard);
  } catch (error) {
    next(error);
  }
}

export async function getAllNominations(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await adminService.listAllNominations(
      req.query as Parameters<typeof adminService.listAllNominations>[0]
    );
    sendSuccess(
      res,
      200,
      'All nominations fetched successfully',
      { nominations: result.nominations },
      result.meta
    );
  } catch (error) {
    next(error);
  }
}

export async function reviewNominationStatus(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const nomination = await adminService.updateNominationStatus(
      req.params.id,
      req.user!.id,
      req.body
    );
    sendSuccess(
      res,
      200,
      `Nomination ${req.body.status.toLowerCase()} successfully`,
      { nomination }
    );
  } catch (error) {
    next(error);
  }
}

export async function getUsers(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await adminService.listRegisteredUsers(
      req.query as Parameters<typeof adminService.listRegisteredUsers>[0]
    );
    sendSuccess(
      res,
      200,
      'Registered users fetched successfully',
      { users: result.users },
      result.meta
    );
  } catch (error) {
    next(error);
  }
}

export async function getUserDetail(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await adminService.getUserDetailWithNominations(req.params.id);
    sendSuccess(
      res,
      200,
      'User details and associated nominations fetched successfully',
      result
    );
  } catch (error) {
    next(error);
  }
}
