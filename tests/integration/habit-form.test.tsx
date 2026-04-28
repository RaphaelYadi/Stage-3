import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DashboardPage from '@/components/habits/DashboardPage';
import { saveSession, saveHabits } from '@/lib/storage';
import { Habit } from '@/types/habit';
import { Session } from '@/types/auth';

const mockPush = vi.fn();
const mockReplace = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
}));

const session: Session = { userId: 'user-1', email: 'user@example.com' };

const existingHabit: Habit = {
  id: 'habit-1',
  userId: 'user-1',
  name: 'Drink Water',
  description: 'Stay hydrated',
  frequency: 'daily',
  createdAt: '2024-01-01T00:00:00.000Z',
  completions: [],
};

describe('habit form', () => {
  beforeEach(() => {
    localStorage.clear();
    mockPush.mockClear();
    mockReplace.mockClear();
    saveSession(session);
  });

  it('shows a validation error when habit name is empty', async () => {
    const user = userEvent.setup();
    render(<DashboardPage />);

    await user.click(screen.getByTestId('create-habit-button'));
    await user.click(screen.getByTestId('habit-save-button'));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Habit name is required');
    });
  });

  it('creates a new habit and renders it in the list', async () => {
    const user = userEvent.setup();
    render(<DashboardPage />);

    await user.click(screen.getByTestId('create-habit-button'));
    await user.type(screen.getByTestId('habit-name-input'), 'Drink Water');
    await user.click(screen.getByTestId('habit-save-button'));

    await waitFor(() => {
      expect(screen.getByTestId('habit-card-drink-water')).toBeInTheDocument();
    });
  });

  it('edits an existing habit and preserves immutable fields', async () => {
    saveHabits([existingHabit]);
    const user = userEvent.setup();
    render(<DashboardPage />);

    await waitFor(() => screen.getByTestId('habit-edit-drink-water'));
    await user.click(screen.getByTestId('habit-edit-drink-water'));

    const nameInput = screen.getByTestId('habit-name-input');
    await user.clear(nameInput);
    await user.type(nameInput, 'Drink More Water');
    await user.click(screen.getByTestId('habit-save-button'));

    await waitFor(() => {
      expect(screen.getByTestId('habit-card-drink-more-water')).toBeInTheDocument();
    });

    const habits: Habit[] = JSON.parse(localStorage.getItem('habit-tracker-habits') || '[]');
    const updated = habits.find((h: Habit) => h.name === 'Drink More Water')!;
    expect(updated.id).toBe(existingHabit.id);
    expect(updated.userId).toBe(existingHabit.userId);
    expect(updated.createdAt).toBe(existingHabit.createdAt);
    expect(updated.completions).toEqual(existingHabit.completions);
  });

  it('deletes a habit only after explicit confirmation', async () => {
    saveHabits([existingHabit]);
    const user = userEvent.setup();
    render(<DashboardPage />);

    await waitFor(() => screen.getByTestId('habit-delete-drink-water'));

    // Click delete — card should still be present (not yet confirmed)
    await user.click(screen.getByTestId('habit-delete-drink-water'));
    expect(screen.getByTestId('habit-card-drink-water')).toBeInTheDocument();

    // Confirm deletion
    await user.click(screen.getByTestId('confirm-delete-button'));

    await waitFor(() => {
      expect(screen.queryByTestId('habit-card-drink-water')).not.toBeInTheDocument();
    });
  });

  it('toggles completion and updates the streak display', async () => {
    saveHabits([existingHabit]);
    const user = userEvent.setup();
    render(<DashboardPage />);

    await waitFor(() => screen.getByTestId('habit-streak-drink-water'));

    const streakBefore = screen.getByTestId('habit-streak-drink-water');
    expect(streakBefore).toHaveTextContent('0');

    await user.click(screen.getByTestId('habit-complete-drink-water'));

    await waitFor(() => {
      const streakAfter = screen.getByTestId('habit-streak-drink-water');
      expect(streakAfter).toHaveTextContent('1');
    });
  });
});
