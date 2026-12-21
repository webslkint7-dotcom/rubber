import type { CookieOptions, NextFunction, Request, Response } from 'express';
import { env } from '../../config/env.js';
import { authService, type AuthTokens } from './auth.service.js';
import type { LoginInput, RegisterInput } from './auth.schema.js';

function baseCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === 'production' ? true : env.COOKIE_SECURE,
    sameSite: 'lax',
    path: '/',
    ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
  };
}

function setAuthCookies(res: Response, tokens: AuthTokens): void {
  const base = baseCookieOptions();

  res.cookie('access_token', tokens.accessToken, {
    ...base,
    maxAge: 15 * 60 * 1000,
  });

  res.cookie('refresh_token', tokens.refreshToken, {
    ...base,
    maxAge: env.JWT_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
  });
}

function clearAuthCookies(res: Response): void {
  const base = baseCookieOptions();
  res.clearCookie('access_token', base);
  res.clearCookie('refresh_token', base);
}

export const authController = {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = req.body as RegisterInput;
      const { user, tokens } = await authService.register(input);
      setAuthCookies(res, tokens);
      res.status(201).json({ success: true, data: { user } });
    } catch (error) {
      next(error);
    }
  },

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const input = req.body as LoginInput;
      const { user, tokens } = await authService.login(input);
      setAuthCookies(res, tokens);
      res.status(200).json({ success: true, data: { user } });
    } catch (error) {
      next(error);
    }
  },

  async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const refreshToken = req.cookies?.refresh_token as string | undefined;
      const { user, tokens } = await authService.refresh(refreshToken);
      setAuthCookies(res, tokens);
      res.status(200).json({ success: true, data: { user } });
    } catch (error) {
      clearAuthCookies(res);
      next(error);
    }
  },

  async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const refreshToken = req.cookies?.refresh_token as string | undefined;
      await authService.logout(refreshToken);
      clearAuthCookies(res);
      res.status(200).json({ success: true, message: 'Logged out successfully' });
    } catch (error) {
      next(error);
    }
  },

  async me(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await authService.getCurrentUser(req.user!.id);
      res.status(200).json({ success: true, data: { user } });
    } catch (error) {
      next(error);
    }
  },
};
