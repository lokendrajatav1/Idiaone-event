import { NextFunction, Request, Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import * as authService from '../services/auth.service';
import { sendSuccess } from '../utils/apiResponse';

export async function register(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.registerUser(req.body);
    sendSuccess(res, 201, 'Registration successful', result);
  } catch (error) {
    next(error);
  }
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.loginUser(req.body);
    sendSuccess(res, 200, 'Login successful', result);
  } catch (error) {
    next(error);
  }
}

export async function logout(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (req.token) {
      await authService.logoutUser(req.token);
    }
    sendSuccess(res, 200, 'Logged out successfully', { loggedOut: true });
  } catch (error) {
    next(error);
  }
}

export async function me(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.getCurrentUserProfile(req.user!.id);
    sendSuccess(res, 200, 'User profile fetched successfully', result);
  } catch (error) {
    next(error);
  }
}
