import mysql from 'mysql2/promise';
import { env } from './env.js';

// TiDB Cloud and most managed MySQL hosts reject plaintext connections; set DB_SSL=false only for a local server.
const useTls = env.DB_SSL ?? /\.tidbcloud\.com$/i.test(env.DB_HOST);

export const pool = mysql.createPool({
  host: env.DB_HOST,
  ssl: useTls ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  connectionLimit: env.DB_CONNECTION_LIMIT,
  waitForConnections: true,
  queueLimit: 0,
  charset: 'utf8mb4',
  dateStrings: true,
  namedPlaceholders: false,
});

export async function verifyDatabaseConnection(): Promise<void> {
  const conn = await pool.getConnection();
  try {
    await conn.ping();
  } finally {
    conn.release();
  }
}
