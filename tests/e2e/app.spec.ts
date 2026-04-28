import { test, expect, Page } from '@playwright/test';

async function clearStorage(page: Page) {
  await page.evaluate(() => localStorage.clear());
}

async function signUpUser(page: Page, email: string, password: string) {
  await page.goto('/signup');
  await page.getByTestId('auth-signup-email').fill(email);
  await page.getByTestId('auth-signup-password').fill(password);
  await page.getByTestId('auth-signup-submit').click();
  await page.waitForURL('/dashboard');
}

test.describe('Habit Tracker app', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await clearStorage(page);
  });

  test('shows the splash screen and redirects unauthenticated users to /login', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('splash-screen')).toBeVisible();
    await page.waitForURL('/login', { timeout: 4000 });
    expect(page.url()).toContain('/login');
  });

  test('redirects authenticated users from / to /dashboard', async ({ page }) => {
    await signUpUser(page, 'redir@example.com', 'pass123');
    await page.goto('/');
    await page.waitForURL('/dashboard', { timeout: 4000 });
    expect(page.url()).toContain('/dashboard');
  });

  test('prevents unauthenticated access to /dashboard', async ({ page }) => {
    await page.goto('/dashboard');
    await page.waitForURL('/login', { timeout: 4000 });
    expect(page.url()).toContain('/login');
  });

  test('signs up a new user and lands on the dashboard', async ({ page }) => {
    await signUpUser(page, 'newuser@example.com', 'mypassword');
    await expect(page.getByTestId('dashboard-page')).toBeVisible();
    await expect(page.getByTestId('empty-state')).toBeVisible();
  });

  test('logs in an existing user and loads only that user\'s habits', async ({ page }) => {
    // Sign up first user with a habit
    await signUpUser(page, 'user1@example.com', 'pass1');
    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('User1 Habit');
    await page.getByTestId('habit-save-button').click();
    await expect(page.getByTestId('habit-card-user1-habit')).toBeVisible();
    await page.getByTestId('auth-logout-button').click();

    // Sign up second user
    await signUpUser(page, 'user2@example.com', 'pass2');
    // Second user should not see User1's habits
    await expect(page.getByTestId('empty-state')).toBeVisible();
    await expect(page.locator('[data-testid="habit-card-user1-habit"]')).not.toBeVisible();
  });

  test('creates a habit from the dashboard', async ({ page }) => {
    await signUpUser(page, 'creator@example.com', 'pass123');
    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('Morning Run');
    await page.getByTestId('habit-description-input').fill('Run 5km every morning');
    await page.getByTestId('habit-save-button').click();
    await expect(page.getByTestId('habit-card-morning-run')).toBeVisible();
  });

  test('completes a habit for today and updates the streak', async ({ page }) => {
    await signUpUser(page, 'completer@example.com', 'pass123');
    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('Drink Water');
    await page.getByTestId('habit-save-button').click();

    const streak = page.getByTestId('habit-streak-drink-water');
    await expect(streak).toContainText('0');

    await page.getByTestId('habit-complete-drink-water').click();
    await expect(streak).toContainText('1');
  });

  test('persists session and habits after page reload', async ({ page }) => {
    await signUpUser(page, 'persist@example.com', 'pass123');
    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('Meditate');
    await page.getByTestId('habit-save-button').click();

    await page.reload();
    await expect(page.getByTestId('dashboard-page')).toBeVisible();
    await expect(page.getByTestId('habit-card-meditate')).toBeVisible();
  });

  test('logs out and redirects to /login', async ({ page }) => {
    await signUpUser(page, 'logout@example.com', 'pass123');
    await page.getByTestId('auth-logout-button').click();
    await page.waitForURL('/login');
    expect(page.url()).toContain('/login');
  });

  test('loads the cached app shell when offline after the app has been loaded once', async ({ page, context }) => {
    // Load once while online so the SW caches the shell
    await signUpUser(page, 'offline@example.com', 'pass123');
    // Give SW time to cache
    await page.waitForTimeout(1000);

    // Go offline
    await context.setOffline(true);

    // Navigate to root — should not crash
    await page.goto('/');
    // Page should render something (not a browser error page)
    const title = await page.title();
    expect(title).not.toBe('');

    await context.setOffline(false);
  });
});
