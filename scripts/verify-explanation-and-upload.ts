import { chromium } from 'playwright';

async function verify() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  console.log('1. Navigating to login...');
  await page.goto('http://localhost:3000/login');
  await page.waitForLoadState('networkidle');

  console.log('2. Logging in as admin...');
  await page.fill('input[type="email"]', 'admin@mqb.demo');
  await page.fill('input[type="password"]', 'Admin#Demo2026');
  await page.click('button[type="submit"]');
  try {
    await page.waitForURL('**/dashboard', { timeout: 8000 });
    console.log('Successfully redirected to /dashboard');
  } catch (e) {
    console.log('Current URL after login attempt:', page.url());
  }
  await page.waitForTimeout(1000);

  console.log('3. Visiting Admin Upload Page...');
  await page.goto('http://localhost:3000/admin/qbanks/upload');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: 'C:/Users/hello/.gemini/antigravity/brain/eb759ade-6835-4121-a214-acb48ff4ca84/verified_admin_upload_suite.png', fullPage: true });
  console.log('Admin Upload Page screenshot saved.');

  console.log('4. Visiting Test Player to verify explanation & video mnemonic breakdown...');
  await page.goto('http://localhost:3000/simulator?qbank=approach-to-histology');
  await page.waitForTimeout(3000);

  // Click first radio option
  const radio = page.locator('input[type="radio"]').first();
  if (await radio.isVisible()) {
    await radio.click();
    await page.waitForTimeout(800);
  }

  // Click Submit Answer button in Tutor mode
  const submitBtn = page.getByRole('button', { name: /Submit Answer/i });
  if (await submitBtn.isVisible() && await submitBtn.isEnabled()) {
    await submitBtn.click();
    await page.waitForTimeout(2000);
  }

  // Scroll to explanation area
  await page.evaluate(() => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' });
  });
  await page.waitForTimeout(1000);

  await page.screenshot({ path: 'C:/Users/hello/.gemini/antigravity/brain/eb759ade-6835-4121-a214-acb48ff4ca84/verified_test_player_explanation.png', fullPage: true });
  console.log('Test Player Explanation screenshot saved.');

  await browser.close();
  console.log('Verification finished successfully!');
}

verify().catch((err) => {
  console.error('Verification error:', err);
  process.exit(1);
});
