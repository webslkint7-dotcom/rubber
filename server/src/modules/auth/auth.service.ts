import crypto from 'node:crypto';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../middleware/errorHandler.js';
import type { UserRole } from '../../middleware/auth.js';
import { authRepository, type ApprovalStatus } from './auth.repository.js';
import type { LoginInput, RegisterInput } from './auth.schema.js';

export interface PublicUser {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  approvalStatus: ApprovalStatus;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function signAccessToken(user: PublicUser): string {
  return jwt.sign(
    { email: user.email, role: user.role },
    env.JWT_ACCESS_SECRET,
    {
      subject: String(user.id),
      expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    }
  );
}

function signRefreshToken(userId: number): string {
  return jwt.sign(
    { jti: crypto.randomUUID() },
    env.JWT_REFRESH_SECRET,
    {
      subject: String(userId),
      expiresIn: `${env.JWT_REFRESH_EXPIRES_DAYS}d`,
    }
  );
}

async function issueSessionTokens(user: PublicUser): Promise<AuthTokens> {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user.id);
  const expiresAt = new Date(Date.now() + env.JWT_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000);

  await authRepository.saveRefreshToken(user.id, hashToken(refreshToken), expiresAt);

  return { accessToken, refreshToken };
}

export const authService = {
  async register(input: RegisterInput): Promise<{ user: PublicUser; tokens: AuthTokens }> {
    const existing = await authRepository.findUserByEmail(input.email);
    if (existing) {
      throw new AppError(409, 'An account with this email already exists', 'EMAIL_EXISTS');
    }

    const passwordHash = await argon2.hash(input.password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
    });

    const isWriter = input.accountType === 'writer';
    const role: UserRole = isWriter ? 'editor' : 'customer';
    const approvalStatus: ApprovalStatus = isWriter ? 'pending' : 'approved';

    const userId = await authRepository.createUser(
      input.fullName,
      input.email,
      passwordHash,
      role,
      approvalStatus
    );
    const user: PublicUser = {
      id: userId,
      fullName: input.fullName,
      email: input.email,
      role,
      approvalStatus,
    };

    const tokens = await issueSessionTokens(user);
    return { user, tokens };
  },

  async login(input: LoginInput): Promise<{ user: PublicUser; tokens: AuthTokens }> {
    const record = await authRepository.findUserByEmail(input.email);
    if (!record) {
      throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const valid = await argon2.verify(record.password_hash, input.password);
    if (!valid) {
      throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const user: PublicUser = {
      id: record.id,
      fullName: record.full_name,
      email: record.email,
      role: record.role,
      approvalStatus: record.approval_status,
    };

    const tokens = await issueSessionTokens(user);
    return { user, tokens };
  },

  async refresh(refreshToken: string | undefined): Promise<{ user: PublicUser; tokens: AuthTokens }> {
    if (!refreshToken) {
      throw new AppError(401, 'Refresh token missing', 'UNAUTHORIZED');
    }

    let payload: jwt.JwtPayload;
    try {
      payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as jwt.JwtPayload;
    } catch {
      throw new AppError(401, 'Invalid or expired refresh token', 'INVALID_REFRESH_TOKEN');
    }

    const tokenHash = hashToken(refreshToken);
    const stored = await authRepository.findRefreshToken(tokenHash);

    if (!stored || stored.revoked_at !== null || new Date(stored.expires_at) <= new Date()) {
      const userId = Number(payload.sub);
      if (Number.isInteger(userId) && userId > 0) {
        await authRepository.revokeAllUserRefreshTokens(userId);
      }
      throw new AppError(401, 'Refresh session is no longer valid', 'REVOKED_REFRESH_TOKEN');
    }

    await authRepository.revokeRefreshToken(tokenHash);

    const userRecord = await authRepository.findUserById(stored.user_id);
    if (!userRecord) {
      throw new AppError(401, 'User account not found', 'UNAUTHORIZED');
    }

    const user: PublicUser = {
      id: userRecord.id,
      fullName: userRecord.full_name,
      email: userRecord.email,
      role: userRecord.role,
      approvalStatus: userRecord.approval_status,
    };

    const tokens = await issueSessionTokens(user);
    return { user, tokens };
  },

  async logout(refreshToken: string | undefined): Promise<void> {
    if (refreshToken) {
      await authRepository.revokeRefreshToken(hashToken(refreshToken));
    }
  },

  async getCurrentUser(userId: number): Promise<PublicUser> {
    const userRecord = await authRepository.findUserById(userId);
    if (!userRecord) {
      throw new AppError(404, 'User not found', 'USER_NOT_FOUND');
    }
    return {
      id: userRecord.id,
      fullName: userRecord.full_name,
      email: userRecord.email,
      role: userRecord.role,
      approvalStatus: userRecord.approval_status,
    };
  },
};
