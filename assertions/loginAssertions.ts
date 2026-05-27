import { expect, Page, APIResponse } from '@playwright/test';

export class LoginAssertions {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async verifyLoginSuccess(): Promise<void> {
    await expect(this.page).not.toHaveURL(/login/);
  }

  async verifyRedirection(path: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(path));
  }

  async verifyInvalidLoginError(): Promise<void> {
    await expect(
      this.page.locator('.ant-notification-notice, p.error-message, .text-red-500, [role="alert"]').first()
    ).toBeVisible();
  }

  async verifyValidationError(): Promise<void> {
    await expect(
      this.page.locator('.ant-notification-notice, p.error-message, .text-red-500, [role="alert"]').first()
    ).toBeVisible();
  }

  async verifyTokenExistsInStorage(): Promise<void> {
    const token = await this.page.evaluate(() => localStorage.getItem('token'));
    expect(token).not.toBeNull();
  }

  async verifyTokenCleared(): Promise<void> {
    const token = await this.page.evaluate(() => localStorage.getItem('auth_token'));
    expect(token).toBeNull();
  }

  async verifyInputMasking(locator: any, type: string): Promise<void> {
    await expect(locator).toHaveAttribute('type', type);
  }

  async verifyPlaceholders(locator: any, placeholder: string): Promise<void> {
    await expect(locator).toHaveAttribute('placeholder', placeholder);
  }

  async verifyApiResponseStatus(response: APIResponse, expectedStatus: number): Promise<void> {
    expect(response.status()).toBe(expectedStatus);
  }
}