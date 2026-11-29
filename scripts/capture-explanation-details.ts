import { chromium } from 'playwright';

async function verifyExplanation() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  console.log('1. Logging in as student...');
  await page.goto('http://localhost:3000/login');
  await page.waitForLoadState('networkidle');
  await page.fill('input[type="email"]', 'admin@mqb.demo');
  await page.fill('input[type="password"]', 'Admin#Demo2026');
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard', { timeout: 8000 });

  console.log('2. Visiting Test Player in tutor mode...');
  await page.goto('http://localhost:3000/simulator?qbank=approach-to-histology');
  await page.waitForTimeout(3000);

  // Click first option choice (supports both button[role="radio"] in MQB and input[type="radio"] in UWorld)
  const optionButton = page.locator('button[role="radio"], input[type="radio"]').first();
  await optionButton.click();
  console.log('Selected option.');
  await page.waitForTimeout(600);

  // Click Submit answer
  const submitBtn = page.getByRole('button', { name: /Submit answer/i });
  if (await submitBtn.isVisible()) {
    await submitBtn.click();
    console.log('Clicked submit answer.');
    await page.waitForTimeout(2000);
  }

  // Scroll down to video mnemonic and explanation
  await page.evaluate(() => {
    window.scrollBy({ top: 800, behavior: 'instant' });
  });
  await page.waitForTimeout(1000);

  await page.screenshot({
    path: 'C:/Users/hello/.gemini/antigravity/brain/eb759ade-6835-4121-a214-acb48ff4ca84/verified_video_mnemonic_box.png'
  });
  console.log('Saved verified_video_mnemonic_box.png');

  // Scroll further down to explanation cards and figure exhibits
  await page.evaluate(() => {
    window.scrollBy({ top: 600, behavior: 'instant' });
  });
  await page.waitForTimeout(1000);

  await page.screenshot({
    path: 'C:/Users/hello/.gemini/antigravity/brain/eb759ade-6835-4121-a214-acb48ff4ca84/verified_clinical_explanation_cards.png'
  });
  console.log('Saved verified_clinical_explanation_cards.png');

  await browser.close();
}

verifyExplanation().catch(console.error);
