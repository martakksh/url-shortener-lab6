import pgPromise from 'pg-promise';
import dotenv from 'dotenv';

dotenv.config();

const pgp = pgPromise();

const db = pgp({
  host: process.env.POSTGRES_HOST || 'db',
  port: Number(process.env.POSTGRES_PORT) || 5432,
  database: process.env.POSTGRES_DB,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
});

export async function checkDbHealth() {
  try {
    await db.one('SELECT 1 AS ok');
    return true;
  } catch (err) {
    console.error('Database health check failed:', err.message);
    return false;
  }
}

export default db;
