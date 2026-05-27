import { Locator, Page } from '@playwright/test';
import { LoginLocators } from '../../locators/loginLocators';

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly forgotPasswordLink: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly visibilityOnIcon: Locator;
  readonly visibilityOffIcon: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator(LoginLocators.standard.usernameInput);
    this.passwordInput = page.locator(LoginLocators.standard.passwordInput);
    this.loginButton = page.locator(LoginLocators.standard.submitButton);
    this.forgotPasswordLink = page.locator(LoginLocators.standard.forgotPasswordLink);
    this.rememberMeCheckbox = page.locator(LoginLocators.standard.rememberMeCheckbox);
    this.visibilityOnIcon = page.locator(LoginLocators.standard.visibilityOnIcon);
    this.visibilityOffIcon = page.locator(LoginLocators.standard.visibilityOffIcon);
  }

  async navigateToLogin(slug?: string): Promise<void> {
    const url = slug ? `/login/${slug}` : '/login';
    await this.page.goto(url);
  }

  async login(username: string, password: string, rememberMe: boolean = false): Promise<void> {
    console.log(`[DEBUG] Attempting login with username: '${username}' and password: '${password}'`);
    await this.usernameInput.waitFor({ state: 'visible' });
    if (username) await this.usernameInput.fill(username);
    if (password) await this.passwordInput.fill(password);
    
    if (rememberMe) {
      await this.rememberMeCheckbox.check();
    }
    await this.page.waitForTimeout(1000);
    await this.loginButton.click();
    await this.page.waitForTimeout(2000); // Wait for potential network redirects
  }

  async clickForgotPassword(): Promise<void> {
    await this.forgotPasswordLink.click();
  }

  async togglePasswordVisibility(): Promise<void> {
    if (await this.visibilityOffIcon.isVisible()) {
      await this.visibilityOffIcon.click();
    } else if (await this.visibilityOnIcon.isVisible()) {
      await this.visibilityOnIcon.click();
    }
  }

  async injectSessionToken(token: string): Promise<void> {
    await this.page.evaluate((jwt) => {
      localStorage.setItem('auth_token', jwt);
    }, token);
  }

  async clearSession(): Promise<void> {
    try {
      // Handle potential native dialogs just in case
      this.page.once('dialog', dialog => dialog.accept().catch(() => {}));
      
      console.log('[DEBUG] Clicking main Log out button');
      // 1. Click on the main "Log out" button on the sidebar
      await this.page.getByRole('button', { name: /Log out|Logout/i }).first().click({ timeout: 5000 });
      
      // Wait for the popup
      await this.page.waitForTimeout(1000);
      
      console.log('[DEBUG] Clicking confirmation button');
      // 2. Click the confirmation button inside the popup
      // We look for 'Yes', 'Confirm', 'OK', or 'Log out' again. We use .nth(1) or .last() if it's 'Log out' to avoid clicking the sidebar again.
      const confirmButton = this.page.getByRole('button', { name: /Yes|Confirm|OK|Log out|Logout/i }).last();
      await confirmButton.click({ timeout: 5000 });
      
      // Wait for the redirect to login page
      await this.page.waitForURL('**/login**', { timeout: 10000 });
      console.log('[DEBUG] Logout successful via UI');
    } catch (e) {
      console.log('[DEBUG] UI Logout failed, falling back to local storage clear:', e.message);
      await this.page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });
    }
  }
}