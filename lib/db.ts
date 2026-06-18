import { Pool } from 'pg';

let pool: Pool;

const getPoolConfig = () => {
  if (process.env.DATABASE_URL) {
    return { connectionString: process.env.DATABASE_URL };
  }
  return {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'people_identity',
  };
};

if (process.env.NODE_ENV === 'production') {
  pool = new Pool(getPoolConfig());
} else {
  const globalWithPg = global as typeof globalThis & {
    pgPool?: Pool;
  };
  if (!globalWithPg.pgPool) {
    globalWithPg.pgPool = new Pool(getPoolConfig());
  }
  pool = globalWithPg.pgPool;
}

export async function ensureDbInitialized() {
  return Promise.resolve();
}

export async function query(text: string, params?: any[]) {
  await ensureDbInitialized();
  return pool.query(text, params);
}

export { pool };
