import { test, expect } from '@playwright/test';

// Needs the demo student: `npm run db:seed-demo` (local/test database only).
const EMAIL = 'student@mqb.demo';
const PASSWORD = 'Student#Demo2026';

test('student flow: login -> block -> reveal -> submit -> Back is not trapped', async ({ page }) => {
  test.setTimeout(180_000);
  const problems: string[] = [];
  page.on('pageerror', e => problems.push(`pageerror: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') problems.push(`console: ${m.text().slice(0, 200)}`); });
  page.on('response', r => { if (r.status() >= 500) problems.push(`HTTP ${r.status()} ${r.url()}`); });

  await page.goto('/login');
  await page.fill('#email', EMAIL);
  await page.fill('#password', PASSWORD);
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL(/\/dashboard/, { timeout: 60_000 });
  await page.screenshot({ path: 'test-results/flow-1-dashboard.png', fullPage: true });

  const slug = 'approach-to-histology';
  const created = await page.request.post('/api/test-sessions', { data: { qbankSlug: slug, mode: 'tutor', questionCount: 0 } });
  expect(created.ok()).toBeTruthy();
  const { sessionId } = await created.json();

  await page.addInitScript(() => { try { localStorage.setItem('mqb_tutorial_seen', '1'); } catch {} });
  await page.goto(`/dashboard/${slug}/test/${sessionId}`);
  await page.waitForSelector('[role="radio"]', { timeout: 30_000 }).catch(async e => {
    await page.screenshot({ path: 'test-results/flow-2-FAILED.png', fullPage: true });
    throw e;
  });
  await page.screenshot({ path: 'test-results/flow-2-question.png', fullPage: true });

  // Answer + reveal
  await page.locator('[role="radio"]').first().click();
  await page.getByRole('button', { name: /Submit answer/i }).click();
  await expect(page.getByText(/Explanation/i).first()).toBeVisible({ timeout: 30_000 });
  await page.screenshot({ path: 'test-results/flow-3-revealed.png', fullPage: true });

  // End block via UI
  await page.getByRole('button', { name: /^End block$/i }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: /^End block$/i }).click();
  await expect(page).toHaveURL(/\/results/, { timeout: 60_000 });
  await page.screenshot({ path: 'test-results/flow-4-results.png', fullPage: true });

  // Back must not bounce the learner straight back to results (history trap).
  await page.goBack();
  await page.waitForTimeout(1500);
  expect(page.url(), 'Back from results must leave the finished block').not.toMatch(/\/(test|results)/);
  await page.screenshot({ path: 'test-results/flow-5-after-back.png' });

  console.log('PROBLEMS:', JSON.stringify(problems, null, 1));
});

