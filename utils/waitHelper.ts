import { Page, Locator } from '@playwright/test';

export class WaitHelper {
  /**
   * Waits for an element to be visible on the page.
   */
  static async waitForVisible(locator: Locator, timeoutMs: number = 5000): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout: timeoutMs });
  }

  /**
   * Waits for an element to be hidden on the page.
   */
  static async waitForHidden(locator: Locator, timeoutMs: number = 5000): Promise<void> {
    await locator.waitFor({ state: 'hidden', timeout: timeoutMs });
  }

  /**
   * Waits for an element to be attached to the DOM.
   */
  static async waitForAttached(locator: Locator, timeoutMs: number = 5000): Promise<void> {
    await locator.waitFor({ state: 'attached', timeout: timeoutMs });
  }

  /**
   * Waits for a specific network state (idle).
   */
  static async waitForNetworkIdle(page: Page, timeoutMs: number = 5000): Promise<void> {
    await page.waitForLoadState('networkidle', { timeout: timeoutMs });
  }

  /**
   * Waits for DOMContentLoaded event.
   */
  static async waitForDOMContentLoad(page: Page, timeoutMs: number = 5000): Promise<void> {
    await page.waitForLoadState('domcontentloaded', { timeout: timeoutMs });
  }

  /**
   * Waits for a specific URL pattern.
   */
  static async waitForUrl(page: Page, urlPattern: string | RegExp, timeoutMs: number = 5000): Promise<void> {
    await page.waitForURL(urlPattern, { timeout: timeoutMs });
  }

  /**
   * Hard timeout wait (use sparingly).
   */
  static async delay(page: Page, ms: number): Promise<void> {
    await page.waitForTimeout(ms);
  }
}
