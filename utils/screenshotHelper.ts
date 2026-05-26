import { Page, TestInfo } from '@playwright/test';
import * as path from 'path';
import * as fs from 'fs';

export class ScreenshotHelper {
  /**
   * Captures a screenshot of the current page viewport and attaches it to the Playwright report.
   */
  static async captureViewport(page: Page, name: string, testInfo: TestInfo): Promise<string> {
    const screenshotDir = path.resolve(__dirname, '../screenshots');
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }

    const cleanName = name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const fileName = `${cleanName}_${Date.now()}.png`;
    const filePath = path.join(screenshotDir, fileName);

    const buffer = await page.screenshot({ path: filePath, fullPage: false });
    await testInfo.attach(name, {
      body: buffer,
      contentType: 'image/png',
    });

    console.log(`[Screenshot Captured]: ${filePath}`);
    return filePath;
  }

  /**
   * Captures a full page screenshot and attaches it to the test info.
   */
  static async captureFullPage(page: Page, name: string, testInfo: TestInfo): Promise<string> {
    const screenshotDir = path.resolve(__dirname, '../screenshots');
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }

    const cleanName = name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const fileName = `full_${cleanName}_${Date.now()}.png`;
    const filePath = path.join(screenshotDir, fileName);

    const buffer = await page.screenshot({ path: filePath, fullPage: true });
    await testInfo.attach(name, {
      body: buffer,
      contentType: 'image/png',
    });

    return filePath;
  }
}
