import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { pool } from '../../config/db.js';
import type { UserRole } from '../../middleware/auth.js';

export type ApprovalStatus = 'approved' | 'pending' | 'rejected';

export interface UserRecord extends RowDataPacket {
  id: number;
  full_name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  approval_status: ApprovalStatus;
  created_at: string;
}

export interface RefreshTokenRecord extends RowDataPacket {
  id: number;
  user_id: number;
  token_hash: string;
  expires_at: string;
  revoked_at: string | null;
}

export const authRepository = {
  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const [rows] = await pool.execute<UserRecord[]>(
      'SELECT id, full_name, email, password_hash, role, approval_status, created_at FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    return rows[0] ?? null;
  },

  async findUserById(id: number): Promise<Omit<UserRecord, 'password_hash'> | null> {
    const [rows] = await pool.execute<UserRecord[]>(
      'SELECT id, full_name, email, role, approval_status, created_at FROM users WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] ?? null;
  },

  async createUser(
    fullName: string,
    email: string,
    passwordHash: string,
    role: UserRole = 'customer',
    approvalStatus: ApprovalStatus = 'approved'
  ): Promise<number> {
    const [result] = await pool.execute<ResultSetHeader>(
      'INSERT INTO users (full_name, email, password_hash, role, approval_status) VALUES (?, ?, ?, ?, ?)',
      [fullName, email, passwordHash, role, approvalStatus]
    );
    return result.insertId;
  },

  async saveRefreshToken(userId: number, tokenHash: string, expiresAt: Date): Promise<void> {
    await pool.execute<ResultSetHeader>(
      'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
      [userId, tokenHash, expiresAt]
    );
  },

  async findRefreshToken(tokenHash: string): Promise<RefreshTokenRecord | null> {
    const [rows] = await pool.execute<RefreshTokenRecord[]>(
      `SELECT id, user_id, token_hash, expires_at, revoked_at
       FROM refresh_tokens
       WHERE token_hash = ?
       LIMIT 1`,
      [tokenHash]
    );
    return rows[0] ?? null;
  },

  async revokeRefreshToken(tokenHash: string): Promise<void> {
    await pool.execute<ResultSetHeader>(
      'UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = ? AND revoked_at IS NULL',
      [tokenHash]
    );
  },

  async revokeAllUserRefreshTokens(userId: number): Promise<void> {
    await pool.execute<ResultSetHeader>(
      'UPDATE refresh_tokens SET revoked_at = NOW() WHERE user_id = ? AND revoked_at IS NULL',
      [userId]
    );
  },
};
