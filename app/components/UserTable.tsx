'use client';

import React, { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  createUserAction,
  updateUserAction,
  deleteUserAction,
  syncUsersAction,
  User
} from '@/app/actions';

export default function UserTable({ initialUsers: users }: { initialUsers: User[] }) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ firstName: '', email: '', phone: '' });
  const [newUserForm, setNewUserForm] = useState({ firstName: '', email: '', phone: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSync = async () => {
    setIsLoading(true);
    setMessage('Syncing users...');
    try {
      const res = await syncUsersAction();
      if (res.success) {
        setMessage(`Successfully synced ${res.syncedCount} new and updated ${res.updatedCount} users.`);
        router.refresh();
      } else {
        setMessage(`Sync Error: ${res.error}`);
      }
    } catch (e) {
      setMessage('An unexpected error occurred during sync.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('Adding user...');
    try {
      const res = await createUserAction(newUserForm);
      if (res.success) {
        setMessage('User created successfully!');
        setNewUserForm({ firstName: '', email: '', phone: '' });
        router.refresh();
      } else {
        setMessage(`Error: ${res.error}`);
      }
    } catch (e) {
      setMessage('An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('Updating user...');
    try {
      const res = await updateUserAction(isEditing!, editForm);
      if (res.success) {
        setMessage('User updated successfully!');
        setIsEditing(null);
        router.refresh();
      } else {
        setMessage(`Error: ${res.error}`);
      }
    } catch (e) {
      setMessage('An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    setIsLoading(true);
    setMessage('Deleting user...');
    try {
      const res = await deleteUserAction(id);
      if (res.success) {
        setMessage('User deleted successfully!');
        router.refresh();
      } else {
        setMessage(`Error: ${res.error}`);
      }
    } catch (e) {
      setMessage('An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const startEdit = (user: User) => {
    setIsEditing(user.id);
    setEditForm({ firstName: user.firstName, email: user.email, phone: user.phone });
  };

  return (
    <div className="max-w-6xl mx-auto w-full space-y-8 py-10 px-4">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">People Identity</h1>
          <p className="text-slate-500 mt-1">Manage your user database and synchronize with external identities.</p>
        </div>
        <button
          onClick={handleSync}
          disabled={isLoading}
          className="inline-flex items-center justify-center px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition-all shadow-sm hover:shadow-md disabled:bg-indigo-300 disabled:cursor-not-allowed"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          {isLoading ? 'Syncing...' : 'Sync Identities'}
        </button>
      </div>

      {/* Status Message */}
      {message && (
        <div className={`flex items-center p-4 rounded-lg text-sm font-medium animate-in fade-in slide-in-from-top-2 duration-300 ${message.includes('Error')
            ? 'bg-red-50 text-red-800 border border-red-100'
            : 'bg-emerald-50 text-emerald-800 border border-emerald-100'
          }`}>
          <span className="flex-grow">{message}</span>
          <button onClick={() => setMessage('')} className="ml-4 opacity-60 hover:opacity-100">✕</button>
        </div>
      )}

      {/* Quick Add Form */}
      <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center">
          <svg className="w-4 h-4 mr-2 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
          Quick Add User
        </h3>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-500 ml-1">First Name</label>
            <input
              className="border border-slate-200 p-2.5 rounded-lg text-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              placeholder="Jane"
              value={newUserForm.firstName}
              onChange={(e) => setNewUserForm({ ...newUserForm, firstName: e.target.value })}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-500 ml-1">Email Address</label>
            <input
              className="border border-slate-200 p-2.5 rounded-lg text-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              placeholder="jane@example.com"
              type="email"
              value={newUserForm.email}
              onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-slate-500 ml-1">Phone Number</label>
            <input
              className="border border-slate-200 p-2.5 rounded-lg text-slate-900 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              placeholder="+1 234 567 890"
              value={newUserForm.phone}
              onChange={(e) => setNewUserForm({ ...newUserForm, phone: e.target.value })}
              required
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-all disabled:bg-slate-300 disabled:cursor-not-allowed"
            >
              Add User
            </button>
          </div>
        </form>
      </section>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Name</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Email</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Phone</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-12 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <svg className="w-12 h-12 mb-3 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                      <p className="text-sm italic">No users available. Sync identities to begin.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="p-4 text-sm font-medium text-slate-900">{user.firstName}</td>
                    <td className="p-4 text-sm text-slate-600">{user.email}</td>
                    <td className="p-4 text-sm text-slate-600 font-mono">{user.phone}</td>
                    <td className="p-4 text-right space-x-3">
                      {isEditing === user.id ? (
                        <div className="inline-flex items-center space-x-2 bg-slate-100 p-2 rounded-lg">
                          <input
                            className="border border-slate-200 p-1 rounded text-slate-900 text-xs w-24 outline-none focus:ring-1 focus:ring-indigo-500"
                            value={editForm.firstName}
                            onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                          />
                          <input
                            className="border border-slate-200 p-1 rounded text-slate-900 text-xs w-32 outline-none focus:ring-1 focus:ring-indigo-500"
                            value={editForm.email}
                            onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                          />
                          <input
                            className="border border-slate-200 p-1 rounded text-slate-900 text-xs w-28 outline-none focus:ring-1 focus:ring-indigo-500"
                            value={editForm.phone}
                            onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                          />
                          <button
                            onClick={handleUpdate}
                            className="bg-indigo-600 text-white px-2 py-1 rounded text-[10px] font-bold uppercase"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setIsEditing(null)}
                            className="bg-slate-300 text-slate-600 px-2 py-1 rounded text-[10px] font-bold uppercase"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex justify-end items-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => startEdit(user)}
                            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
                            title="Edit User"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 5.232z" /></svg>
                          </button>
                          <button
                            onClick={() => handleDelete(user.id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                            title="Delete User"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
