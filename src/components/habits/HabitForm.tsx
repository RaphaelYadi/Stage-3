'use client';

import { useState } from 'react';
import { Habit } from '@/types/habit';
import { validateHabitName } from '@/lib/validators';

interface HabitFormProps {
  initial?: Partial<Habit>;
  onSave: (data: { name: string; description: string; frequency: 'daily' }) => void;
  onCancel: () => void;
}

export default function HabitForm({ initial, onSave, onCancel }: HabitFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [frequency] = useState<'daily'>('daily');
  const [nameError, setNameError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = validateHabitName(name);
    if (!result.valid) {
      setNameError(result.error);
      return;
    }
    setNameError(null);
    onSave({ name: result.value, description: description.trim(), frequency });
  }

  return (
    <form data-testid="habit-form" onSubmit={handleSubmit} noValidate>
      <div className="mb-4">
        <label htmlFor="habit-name" className="block text-sm font-medium text-gray-700 mb-1">
          Habit name <span aria-hidden="true">*</span>
        </label>
        <input
          id="habit-name"
          data-testid="habit-name-input"
          type="text"
          value={name}
          onChange={(e) => { setName(e.target.value); setNameError(null); }}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition"
          placeholder="e.g. Drink Water"
          aria-describedby={nameError ? 'name-error' : undefined}
          aria-invalid={!!nameError}
        />
        {nameError && (
          <p id="name-error" role="alert" className="mt-1 text-red-600 text-xs">
            {nameError}
          </p>
        )}
      </div>

      <div className="mb-4">
        <label htmlFor="habit-description" className="block text-sm font-medium text-gray-700 mb-1">
          Description <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <textarea
          id="habit-description"
          data-testid="habit-description-input"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition resize-none"
          placeholder="Why do you want to build this habit?"
        />
      </div>

      <div className="mb-6">
        <label htmlFor="habit-frequency" className="block text-sm font-medium text-gray-700 mb-1">
          Frequency
        </label>
        <select
          id="habit-frequency"
          data-testid="habit-frequency-select"
          value={frequency}
          disabled
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-gray-50 outline-none"
        >
          <option value="daily">Daily</option>
        </select>
      </div>

      <div className="flex gap-3">
        <button
          data-testid="habit-save-button"
          type="submit"
          className="flex-1 bg-brand-600 hover:bg-brand-700 text-white font-semibold py-2.5 rounded-lg transition focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
        >
          Save habit
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-lg transition focus:ring-2 focus:ring-gray-400 focus:ring-offset-2"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
