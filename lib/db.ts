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

export async function initDb() {
  const client = await pool.connect();
  try {
    // Create the "user" table (using double quotes because 'user' is a reserved keyword in PostgreSQL)
    await client.query(`
      CREATE TABLE IF NOT EXISTS "user" (
        id SERIAL PRIMARY KEY,
        first_name VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        phone VARCHAR(50) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('Database initialized successfully: "user" table is ready.');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  } finally {
    client.release();
  }
}

let initializedPromise: Promise<void> | null = null;

export async function ensureDbInitialized() {
  if (!initializedPromise) {
    initializedPromise = initDb();
  }
  return initializedPromise;
}

export async function query(text: string, params?: any[]) {
  await ensureDbInitialized();
  return pool.query(text, params);
}

export { pool };
