import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:5173', timezoneId: 'Asia/Kolkata', locale: 'en-US' });

test('local midnight resets progress and keeps both meals in history', async ({ page, baseURL }) => {
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== baseURL) return route.abort();
    if (url.pathname !== '/services/geminiService.ts') return route.continue();
    return route.fulfill({
      contentType: 'application/javascript',
      body: `
        export class MissingGeminiKeyError extends Error {}
        export const getAiSuggestion = async () => '';
        export const calculateCaloriesFromGemini = async food => ({
          totalCalories: food === 'Dinner' ? 450 : 150, items: [], advice: ''
        });
      `,
    });
  });

  await page.clock.install({ time: new Date('2026-12-31T23:58:00+05:30') });
  await page.clock.pauseAt(new Date('2026-12-31T23:59:59+05:30'));
  await page.goto('/');

  async function recordMeal(name: string) {
    await page.getByPlaceholder(/Describe your food/).fill(name);
    await page.getByRole('button', { name: 'Submit for calculation' }).click();
  }

  await recordMeal('Dinner');
  await expect(page.getByText('450 / 2,000 kcal consumed', { exact: true })).toBeVisible();
  await page.clock.fastForward(1000);
  await expect(page.getByText('0 / 2,000 kcal consumed', { exact: true })).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');

  await page.clock.fastForward(1000);
  await recordMeal('Snack');
  await expect(page.getByText('150 / 2,000 kcal consumed', { exact: true })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Dinner' })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Snack' })).toBeVisible();

  // Simulate a suspended tab whose midnight timer did not fire.
  await page.clock.setSystemTime(new Date('2027-01-02T08:00:00+05:30'));
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.getByText('0 / 2,000 kcal consumed', { exact: true })).toBeVisible();
});
