'use server';

import { revalidatePath } from 'next/cache';
import {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  syncExternalUsers,
  User as UserType,
} from '../lib/users';

export type User = UserType;

export type ActionResponse<T> = 
  | { success: true; user: T }
  | { success: false; error: string };

export type SyncResponse = 
  | { success: true; syncedCount: number; updatedCount: number; errors: string[] }
  | { success: false; error: string };

export async function getUsersAction(): Promise<User[]> {
  try {
    return await getAllUsers();
  } catch (error) {
    console.error('Failed to get users:', error);
    throw new Error('Failed to retrieve users from database.');
  }
}

export async function createUserAction(data: Omit<User, 'id'>): Promise<ActionResponse<User>> {
  try {
    if (!data.firstName || !data.email || !data.phone) {
      throw new Error('First name, email, and phone are required.');
    }
    const newUser = await createUser(data);
    revalidatePath('/');
    return { success: true, user: newUser };
  } catch (error: any) {
    console.error('Failed to create user:', error);
    return { success: false, error: error.message || 'Failed to create user.' };
  }
}

export async function updateUserAction(id: number, data: Partial<Omit<User, 'id'>>): Promise<ActionResponse<User>> {
  try {
    const updated = await updateUser(id, data);
    if (!updated) {
      throw new Error(`User with ID ${id} not found.`);
    }
    revalidatePath('/');
    return { success: true, user: updated };
  } catch (error: any) {
    console.error('Failed to update user:', error);
    return { success: false, error: error.message || 'Failed to update user.' };
  }
}

export async function deleteUserAction(id: number): Promise<{ success: boolean; error?: string }> {
  try {
    const success = await deleteUser(id);
    if (!success) {
      throw new Error(`User with ID ${id} not found or already deleted.`);
    }
    revalidatePath('/');
    return { success: true };
  } catch (error: any) {
    console.error('Failed to delete user:', error);
    return { success: false, error: error.message || 'Failed to delete user.' };
  }
}

export async function syncUsersAction(): Promise<SyncResponse> {
  try {
    const result = await syncExternalUsers();
    revalidatePath('/');
    return { success: true, ...result };
  } catch (error: any) {
    console.error('Failed to sync users:', error);
    return { success: false, error: error.message || 'Failed to sync users from external API.' };
  }
}
