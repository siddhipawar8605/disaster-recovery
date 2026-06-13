import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// A pooled connection shared across the app. Promise-based so we can
// `await pool.query(...)` everywhere.
export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'disasterconnect',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  decimalNumbers: true,
  // Hosted MySQL providers (Aiven, TiDB Cloud, etc.) require TLS.
  // Set DB_SSL=true in production. DB_SSL_CA can hold the provider's CA cert.
  ...(process.env.DB_SSL === 'true' && {
    ssl: process.env.DB_SSL_CA
      ? { ca: process.env.DB_SSL_CA }
      : { rejectUnauthorized: true },
  }),
});

export async function assertDbConnection() {
  const conn = await pool.getConnection();
  try {
    await conn.ping();
    console.log('✓ MySQL connected');
  } finally {
    conn.release();
  }
}
