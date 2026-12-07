import mysql from 'mysql2/promise';
import { ensureEnvLoaded } from './env.js';

let pool;

/**
 * Returns a shared MySQL/MariaDB connection pool optimized for serverless reuse.
 */
export function getPool() {
  if (pool) return pool;

  ensureEnvLoaded();

  const useSsl = process.env.DB_SSL === 'true';
  const sslConfig = useSsl ? { rejectUnauthorized: false } : undefined;

  if (process.env.DATABASE_URL) {
    pool = mysql.createPool({
      uri: process.env.DATABASE_URL,
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      decimalNumbers: true,
      ssl: sslConfig,
    });
  } else {
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'boda_user',
      password: process.env.DB_PASSWORD || 'boda_pass',
      database: process.env.DB_NAME || 'boda_jd',
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      decimalNumbers: true,
      ssl: sslConfig,
    });
  }

  return pool;
}

/**
 * Executes a callback inside a SQL transaction (BEGIN / COMMIT / ROLLBACK).
 */
export async function withTransaction(fn) {
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
