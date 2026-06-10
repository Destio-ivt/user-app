import { query } from './db';

export interface User {
  id: number;
  firstName: string;
  email: string;
  phone: string;
  createdAt?: string;
}

export async function getAllUsers(): Promise<User[]> {
  const result = await query(
    'SELECT id, first_name AS "firstName", email, phone, created_at AS "createdAt" FROM "user" ORDER BY id DESC'
  );
  return result.rows;
}

export async function getUserById(id: number): Promise<User | null> {
  const result = await query(
    'SELECT id, first_name AS "firstName", email, phone, created_at AS "createdAt" FROM "user" WHERE id = $1',
    [id]
  );
  if (result.rows.length === 0) return null;
  return result.rows[0];
}

export async function createUser(user: Omit<User, 'id'>): Promise<User> {
  const result = await query(
    'INSERT INTO "user" (first_name, email, phone) VALUES ($1, $2, $3) RETURNING id, first_name AS "firstName", email, phone, created_at AS "createdAt"',
    [user.firstName, user.email, user.phone]
  );
  return result.rows[0];
}

export async function updateUser(id: number, user: Partial<Omit<User, 'id'>>): Promise<User | null> {
  const existing = await getUserById(id);
  if (!existing) return null;

  const firstName = user.firstName !== undefined ? user.firstName : existing.firstName;
  const email = user.email !== undefined ? user.email : existing.email;
  const phone = user.phone !== undefined ? user.phone : existing.phone;

  const result = await query(
    'UPDATE "user" SET first_name = $2, email = $3, phone = $4 WHERE id = $1 RETURNING id, first_name AS "firstName", email, phone, created_at AS "createdAt"',
    [id, firstName, email, phone]
  );
  return result.rows[0];
}

export async function deleteUser(id: number): Promise<boolean> {
  const result = await query('DELETE FROM "user" WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function syncExternalUsers(): Promise<{ syncedCount: number; updatedCount: number; errors: string[] }> {
  const apiUrl = process.env.EXTERNAL_API || 'https://dummyjson.com/users?limit=10&select=firstName,email,phone';
  
  try {
    const res = await fetch(apiUrl);
    if (!res.ok) {
      throw new Error(`Failed to fetch users from external API: ${res.statusText}`);
    }
    
    const data = await res.json();
    if (!data || !Array.isArray(data.users)) {
      throw new Error('Invalid response structure from external API. Expected "users" array.');
    }
    
    let syncedCount = 0;
    let updatedCount = 0;
    const errors: string[] = [];
    
    for (const apiUser of data.users) {
      try {
        const firstName = apiUser.firstName || 'Unknown';
        const email = apiUser.email || '';
        const phone = apiUser.phone || '';
        
        if (!email) {
          errors.push(`Skipped user with no email: ${firstName}`);
          continue;
        }
        
        // Use PostgreSQL upsert (ON CONFLICT on email)
        const result = await query(`
          INSERT INTO "user" (first_name, email, phone)
          VALUES ($1, $2, $3)
          ON CONFLICT (email)
          DO UPDATE SET first_name = EXCLUDED.first_name, phone = EXCLUDED.phone
          RETURNING (xmax = 0) AS is_insert;
        `, [firstName, email, phone]);
        
        const isInsert = result.rows[0]?.is_insert;
        if (isInsert) {
          syncedCount++;
        } else {
          updatedCount++;
        }
      } catch (err: any) {
        errors.push(`Failed to save user ${apiUser.firstName}: ${err.message || err}`);
      }
    }
    
    return { syncedCount, updatedCount, errors };
  } catch (error: any) {
    console.error('Error in syncExternalUsers:', error);
    throw error;
  }
}
