const { chromium } = require('playwright');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, 'config/staging.env') });

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ baseURL: process.env.BASE_URL });
  const page = await context.newPage();

  console.log('Navigating to login...');
  await page.goto('/login');
  
  console.log(`Filling credentials: ${process.env.LOGIN_EMAIL} / ${process.env.LOGIN_PASSWORD}`);
  await page.fill('#username', process.env.LOGIN_EMAIL);
  await page.fill('#password', process.env.LOGIN_PASSWORD);
  
  console.log('Clicking submit...');
  await page.click('button[type="submit"]');

  console.log('Waiting 5 seconds...');
  await page.waitForTimeout(5000);

  const url = page.url();
  console.log('Current URL:', url);

  const ls = await page.evaluate(() => Object.keys(localStorage));
  console.log('LocalStorage keys:', ls);

  const html = await page.evaluate(() => document.body.innerText);
  console.log('Body Text Snippet:', html.substring(0, 500));

  await browser.close();
})();
