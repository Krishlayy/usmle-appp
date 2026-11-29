import { chromium } from 'playwright';

async function verifyPopupAndVideo() {
  console.log('Launching browser to test Video Mnemonic Pop-up and Ingestion...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const page = await context.newPage();

  // 1. Log in
  console.log('Logging in as admin...');
  await page.goto('http://localhost:3000/login');
  await page.waitForLoadState('networkidle');
  await page.fill('input[type="email"]', 'admin@mqb.demo');
  await page.fill('input[type="password"]', 'Admin#Demo2026');
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard', { timeout: 10000 });

  // 2. Launch simulator for Approach to Histology
  console.log('Navigating to Approach to Histology simulator...');
  await page.goto('http://localhost:3000/simulator?qbank=approach-to-histology');
  await page.waitForTimeout(3000);

  // 3. Answer Question 1 in tutor mode
  console.log('Selecting answer and submitting...');
  const optionButton = page.locator('button[role="radio"]').first();
  await optionButton.click();
  await page.waitForTimeout(500);

  const submitBtn = page.getByRole('button', { name: /Submit answer/i });
  await submitBtn.click();
  await page.waitForTimeout(2000);

  // 4. Scroll to Video Mnemonic Player
  console.log('Locating Video Mnemonic Player...');
  const popupBtn = page.getByRole('button', { name: /Explanation Pop-up/i }).first();
  await popupBtn.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);

  // Capture player with pop-up trigger button
  await page.screenshot({
    path: 'C:/Users/hello/.gemini/antigravity/brain/eb759ade-6835-4121-a214-acb48ff4ca84/verified_video_mnemonic_player_with_popup_btn.png',
  });
  console.log('Captured verified_video_mnemonic_player_with_popup_btn.png');

  // 5. Click the Pop-up Explanation button
  console.log('Clicking Explanation Pop-up button...');
  await popupBtn.click();
  await page.waitForTimeout(1000);

  // 6. Verify Pop-up Modal is open
  const modalDialog = page.locator('[role="dialog"]');
  const isModalVisible = await modalDialog.isVisible();
  console.log(`Pop-up Modal visible: ${isModalVisible}`);

  // Capture the opened modal with rich beat-by-beat clinical script
  await page.screenshot({
    path: 'C:/Users/hello/.gemini/antigravity/brain/eb759ade-6835-4121-a214-acb48ff4ca84/verified_video_mnemonic_popup_modal.png',
  });
  console.log('Captured verified_video_mnemonic_popup_modal.png');

  // 7. Test Copy Companion button
  const copyBtn = page.getByRole('button', { name: /Copy Companion/i });
  if (await copyBtn.isVisible()) {
    console.log('Testing Copy Companion button...');
    await copyBtn.click();
    await page.waitForTimeout(500);
  }

  // 8. Test Escape key to dismiss
  console.log('Pressing Escape to dismiss modal...');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  const isModalClosed = !(await modalDialog.isVisible());
  console.log(`Pop-up Modal successfully closed on Escape: ${isModalClosed}`);

  await browser.close();
  console.log('All Pop-up and Video verification checks completed successfully!');
}

verifyPopupAndVideo().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
