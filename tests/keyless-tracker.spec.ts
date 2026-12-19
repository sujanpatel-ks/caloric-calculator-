import { expect, test } from '@playwright/test';

test('the tracker stays usable without a Gemini key', async ({ page, baseURL }) => {
  const apiRequests: string[] = [];
  await page.route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.hostname.endsWith('.googleapis.com') || ['fetch', 'xhr'].includes(request.resourceType())) {
      apiRequests.push(url.hostname);
      return route.abort();
    }
    // Keep the smoke test independent of external assets such as the Tailwind CDN.
    return url.origin === baseURL ? route.continue() : route.abort();
  });

  await page.goto('/');
  await expect(page.getByRole('heading', { name: "Today's Progress" })).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);

  async function editGoal(goal: number) {
    await page.getByRole('button', { name: 'Edit Goal' }).click();
    await page.getByRole('spinbutton', { name: 'Daily calorie goal' }).fill(String(goal));
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByText(`0 / ${goal.toLocaleString('en-US')} kcal consumed`)).toBeVisible();
  }

  await editGoal(2150);
  const missingKey = page.getByRole('alert').filter({ hasText: /Gemini API key is missing/i });
  await page.getByPlaceholder(/Describe your food/).fill('One apple');
  await page.getByRole('button', { name: 'Submit for calculation' }).click();
  await expect(missingKey).toBeVisible();

  await page.getByPlaceholder(/breakfast ideas/).fill('Suggest a breakfast');
  await page.getByRole('button', { name: 'Get Suggestion' }).click();
  await expect(missingKey).toHaveCount(2);

  await editGoal(2300);
  expect(apiRequests).toEqual([]);
});
