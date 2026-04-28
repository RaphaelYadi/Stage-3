'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Habit } from '@/types/habit';
import { Session } from '@/types/auth';
import {
  getSession,
  clearSession,
  getHabitsForUser,
  addHabit,
  updateHabit,
  deleteHabit,
} from '@/lib/storage';
import { toggleHabitCompletion } from '@/lib/habits';
import HabitCard from './HabitCard';
import HabitForm from './HabitForm';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

type FormMode = 'hidden' | 'create' | 'edit';

export default function DashboardPage() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [formMode, setFormMode] = useState<FormMode>('hidden');
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const today = getTodayString();

  useEffect(() => {
    const s = getSession();
    if (!s) {
      router.replace('/login');
      return;
    }
    setSession(s);
    setHabits(getHabitsForUser(s.userId));
  }, [router]);

  function handleLogout() {
    clearSession();
    router.push('/login');
  }

  function handleCreate(data: { name: string; description: string; frequency: 'daily' }) {
    if (!session) return;
    const habit: Habit = {
      id: generateId(),
      userId: session.userId,
      name: data.name,
      description: data.description,
      frequency: 'daily',
      createdAt: new Date().toISOString(),
      completions: [],
    };
    addHabit(habit);
    setHabits(getHabitsForUser(session.userId));
    setFormMode('hidden');
  }

  function handleEdit(data: { name: string; description: string; frequency: 'daily' }) {
    if (!editingHabit || !session) return;
    const updated: Habit = {
      ...editingHabit,
      name: data.name,
      description: data.description,
    };
    updateHabit(updated);
    setHabits(getHabitsForUser(session.userId));
    setFormMode('hidden');
    setEditingHabit(null);
  }

  function handleDelete(id: string) {
    if (!session) return;
    deleteHabit(id);
    setHabits(getHabitsForUser(session.userId));
  }

  function handleToggle(habit: Habit) {
    if (!session) return;
    const updated = toggleHabitCompletion(habit, today);
    updateHabit(updated);
    setHabits(getHabitsForUser(session.userId));
  }

  function openEdit(habit: Habit) {
    setEditingHabit(habit);
    setFormMode('edit');
  }

  function closeForm() {
    setFormMode('hidden');
    setEditingHabit(null);
  }

  if (!session) return null;

  return (
    <div data-testid="dashboard-page" className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🌱</span>
            <span className="font-bold text-brand-700">Habit Tracker</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500 hidden sm:inline">{session.email}</span>
            <button
              data-testid="auth-logout-button"
              type="button"
              onClick={handleLogout}
              className="text-sm text-gray-600 hover:text-red-600 font-medium transition focus:ring-2 focus:ring-red-400 rounded px-2 py-1"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* Page title + create button */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Habits</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {today} — {habits.filter((h) => h.completions.includes(today)).length}/{habits.length} done today
            </p>
          </div>
          {formMode === 'hidden' && (
            <button
              data-testid="create-habit-button"
              type="button"
              onClick={() => setFormMode('create')}
              className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
            >
              + New habit
            </button>
          )}
        </div>

        {/* Create/edit form */}
        {formMode !== 'hidden' && (
          <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6 shadow-sm">
            <h2 className="text-base font-semibold text-gray-900 mb-4">
              {formMode === 'create' ? 'Create a new habit' : 'Edit habit'}
            </h2>
            <HabitForm
              initial={formMode === 'edit' && editingHabit ? editingHabit : undefined}
              onSave={formMode === 'create' ? handleCreate : handleEdit}
              onCancel={closeForm}
            />
          </div>
        )}

        {/* Habit list or empty state */}
        {habits.length === 0 ? (
          <div
            data-testid="empty-state"
            className="text-center py-16 text-gray-400"
          >
            <div className="text-5xl mb-3">📋</div>
            <p className="text-lg font-medium text-gray-600">No habits yet</p>
            <p className="text-sm mt-1">Click &ldquo;+ New habit&rdquo; to get started.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {habits.map((habit) => (
              <li key={habit.id}>
                <HabitCard
                  habit={habit}
                  today={today}
                  onToggle={handleToggle}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                />
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
