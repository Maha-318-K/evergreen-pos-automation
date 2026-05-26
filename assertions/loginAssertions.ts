import { expect, Page } from '@playwright/test';
import { LoginPage } from '../pages/auth/loginPage';

export class LoginAssertions {
  private readonly page: Page;
  private readonly loginPage: LoginPage;

  constructor(page: Page, loginPage: LoginPage) {
    this.page = page;
    this.loginPage = loginPage;
  }

  /**
   * Verifies standard login was successful by validating URL redirect to standard dashboard.
   */
  async verifyStandardLoginSuccess(): Promise<void> {
    // Standard technician dashboard redirects to /field-technician/dashboard or /dashboard
    await expect(this.page).toHaveURL(/.*(dashboard|field-technician)/, { timeout: 10000 });
  }

  /**
   * Verifies nursery login was successful by validating URL redirect.
   */
  async verifyNurseryLoginSuccess(): Promise<void> {
    await expect(this.page).toHaveURL(/.*(dashboard|field-technician)/, { timeout: 10000 });
  }

  /**
   * Verifies standard form-level error message.
   */
  async verifyFormErrorMessage(expectedMessage: string): Promise<void> {
    const errorText = await this.loginPage.getFormErrorMessage();
    expect(errorText).toContain(expectedMessage);
  }

  /**
   * Verifies nursery form inline username/email error.
   */
  async verifyInlineUsernameError(expectedMessage: string): Promise<void> {
    const errorText = await this.loginPage.getInlineUsernameError();
    expect(errorText.trim()).toBe(expectedMessage);
  }

  /**
   * Verifies nursery form inline password error.
   */
  async verifyInlinePasswordError(expectedMessage: string): Promise<void> {
    const errorText = await this.loginPage.getInlinePasswordError();
    expect(errorText.trim()).toBe(expectedMessage);
  }

  /**
   * Verifies nursery toast pop-up error notification.
   */
  async verifyToastErrorMessage(expectedMessage: string): Promise<void> {
    const errorText = await this.loginPage.getToastErrorMessage();
    expect(errorText).toContain(expectedMessage);
  }

  /**
   * Verifies the password field mask state (hidden/visible).
   */
  async verifyPasswordInputType(expectedType: 'password' | 'text'): Promise<void> {
    const inputType = await this.loginPage.nurseryPasswordInput.getAttribute('type');
    expect(inputType).toBe(expectedType);
  }

  /**
   * Verifies that the login button is in loading/disabled state.
   */
  async verifyLoginButtonLoadingState(portal: 'standard' | 'nursery', isLoading: boolean): Promise<void> {
    const button = portal === 'standard' ? this.loginPage.standardSubmitButton : this.loginPage.nurserySubmitButton;
    if (isLoading) {
      await expect(button).toBeDisabled();
      await expect(button).toHaveText(/Logging in.../);
    } else {
      await expect(button).toBeEnabled();
      await expect(button).toHaveText(/Login/);
    }
  }

  /**
   * Verifies remembered credentials are populated in localStorage.
   */
  async verifyRememberedCredentials(expectedUsername: string): Promise<void> {
    // Check localStorage items directly
    const storedUsername = await this.page.evaluate(() => localStorage.getItem('rememberedUserName'));
    const storedEncryptedPassword = await this.page.evaluate(() => localStorage.getItem('rememberedPass'));
    
    expect(storedUsername).toBe(expectedUsername);
    expect(storedEncryptedPassword).not.toBeNull();
    expect(storedEncryptedPassword?.length).toBeGreaterThan(0);
  }

  /**
   * Verifies local storage values are cleared upon logout (or non-remember-me setting).
   */
  async verifyRememberedCredentialsCleared(): Promise<void> {
    const storedUsername = await this.page.evaluate(() => localStorage.getItem('rememberedUserName'));
    const storedEncryptedPassword = await this.page.evaluate(() => localStorage.getItem('rememberedPass'));
    
    expect(storedUsername).toBeNull();
    expect(storedEncryptedPassword).toBeNull();
  }

  /**
   * Verifies browser cookies have auth_token on login success.
   */
  async verifyAuthCookiePresent(): Promise<void> {
    const cookies = await this.page.context().cookies();
    const tokenCookie = cookies.find(cookie => cookie.name === 'auth_token');
    expect(tokenCookie).toBeDefined();
    expect(tokenCookie?.value).not.toBe('');
  }

  /**
   * Generic success assertion used by the smoke spec.
   */
  async verifyLoginSuccess(): Promise<void> {
    await this.verifyStandardLoginSuccess();
  }

  /**
   * Generic invalid login assertion used by the smoke spec.
   */
  async verifyInvalidLoginError(): Promise<void> {
    const errorText = await this.loginPage.getFormErrorMessage();
    expect(errorText).toBeTruthy(); // Generic check for any form error
  }

  /**
   * Generic validation error assertion used by the smoke spec.
   */
  async verifyValidationError(): Promise<void> {
    // Standard portal usually shows form level error for format issues as well, or we can check truthiness.
    const errorText = await this.loginPage.getFormErrorMessage();
    expect(errorText).toBeTruthy();
  }
}
