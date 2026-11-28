import { chromium } from 'playwright';

async function captureMnemonic() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  await page.goto('http://localhost:3000/login');
  await page.waitForLoadState('networkidle');
  await page.fill('input[type="email"]', 'admin@mqb.demo');
  await page.fill('input[type="password"]', 'Admin#Demo2026');
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard', { timeout: 8000 });

  await page.goto('http://localhost:3000/simulator?qbank=approach-to-histology');
  await page.waitForTimeout(3000);

  // Click first option choice
  const optionButton = page.locator('button[role="radio"]').first();
  await optionButton.click();
  await page.waitForTimeout(500);

  // Click Submit answer
  const submitBtn = page.getByRole('button', { name: /Submit answer/i });
  await submitBtn.click();
  await page.waitForTimeout(2000);

  // Scroll to video mnemonic player
  const videoElem = page.getByText(/Video Mnemonic/i).first();
  if (await videoElem.isVisible()) {
    await videoElem.scrollIntoViewIfNeeded();
  } else {
    await page.evaluate(() => {
      window.scrollTo({ top: 900, behavior: 'instant' });
    });
  }
  await page.waitForTimeout(1000);

  await page.screenshot({
    path: 'C:/Users/hello/.gemini/antigravity/brain/eb759ade-6835-4121-a214-acb48ff4ca84/verified_video_mnemonic_breakdown_card.png'
  });
  console.log('Saved verified_video_mnemonic_breakdown_card.png');

  await browser.close();
}

captureMnemonic().catch(console.error);
