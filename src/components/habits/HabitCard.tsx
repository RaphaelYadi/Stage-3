'use client';

import { useState } from 'react';
import { Habit } from '@/types/habit';
import { getHabitSlug } from '@/lib/slug';
import { calculateCurrentStreak } from '@/lib/streaks';

interface HabitCardProps {
  habit: Habit;
  today: string;
  onToggle: (habit: Habit) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (id: string) => void;
}

export default function HabitCard({ habit, today, onToggle, onEdit, onDelete }: HabitCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const slug = getHabitSlug(habit.name);
  const isCompleted = habit.completions.includes(today);
  const streak = calculateCurrentStreak(habit.completions, today);

  return (
    <article
      data-testid={`habit-card-${slug}`}
      className={`rounded-xl border p-4 transition ${
        isCompleted
          ? 'bg-brand-50 border-brand-200'
          : 'bg-white border-gray-200'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Complete toggle */}
        <button
          data-testid={`habit-complete-${slug}`}
          type="button"
          onClick={() => onToggle(habit)}
          aria-label={isCompleted ? `Unmark ${habit.name} as complete` : `Mark ${habit.name} as complete`}
          aria-pressed={isCompleted}
          className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 ${
            isCompleted
              ? 'bg-brand-500 border-brand-500 text-white'
              : 'border-gray-300 hover:border-brand-400'
          }`}
        >
          {isCompleted && (
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className={`font-semibold text-sm ${isCompleted ? 'text-brand-700 line-through' : 'text-gray-900'}`}>
              {habit.name}
            </h3>
            <span
              data-testid={`habit-streak-${slug}`}
              className={`text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-1 ${
                streak > 0 ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-500'
              }`}
            >
              🔥 {streak} day{streak !== 1 ? 's' : ''}
            </span>
          </div>

          {habit.description && (
            <p className="mt-1 text-xs text-gray-500 truncate">{habit.description}</p>
          )}

          <div className="mt-3 flex items-center gap-2">
            <button
              data-testid={`habit-edit-${slug}`}
              type="button"
              onClick={() => onEdit(habit)}
              className="text-xs text-gray-500 hover:text-brand-600 font-medium transition focus:ring-2 focus:ring-brand-500 rounded px-1"
            >
              Edit
            </button>
            <span aria-hidden="true" className="text-gray-200">|</span>
            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-red-600">Delete this habit?</span>
                <button
                  data-testid="confirm-delete-button"
                  type="button"
                  onClick={() => onDelete(habit.id)}
                  className="text-xs bg-red-600 hover:bg-red-700 text-white font-medium px-2 py-0.5 rounded transition focus:ring-2 focus:ring-red-500"
                >
                  Yes, delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="text-xs text-gray-500 hover:text-gray-700 font-medium transition"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                data-testid={`habit-delete-${slug}`}
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="text-xs text-gray-500 hover:text-red-600 font-medium transition focus:ring-2 focus:ring-red-400 rounded px-1"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
