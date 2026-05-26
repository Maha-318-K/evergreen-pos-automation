import { Page, Locator } from '@playwright/test';
import { LoginLocators } from '../../locators/loginLocators';
import { WaitHelper } from '../../utils/waitHelper';

export class LoginPage {
  readonly page: Page;

  // Standard Login Locators
  readonly standardUsernameInput: Locator;
  readonly standardPasswordInput: Locator;
  readonly standardSubmitButton: Locator;
  readonly standardErrorMessage: Locator;
  readonly standardLogo: Locator;

  // Nursery Login Locators
  readonly nurseryUsernameInput: Locator;
  readonly nurseryPasswordInput: Locator;
  readonly nurserySubmitButton: Locator;
  readonly nurseryLogo: Locator;
  readonly nurseryTitle: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly forgotPasswordLink: Locator;
  readonly passwordToggleIcon: Locator;
  readonly visibilityOnIcon: Locator;
  readonly visibilityOffIcon: Locator;
  readonly usernameError: Locator;
  readonly passwordError: Locator;
  readonly toastNotification: Locator;
  readonly toastDescription: Locator;

  constructor(page: Page) {
    this.page = page;

    // Standard Login bindings
    this.standardUsernameInput = page.locator(LoginLocators.standard.usernameInput);
    this.standardPasswordInput = page.locator(LoginLocators.standard.passwordInput);
    this.standardSubmitButton = page.locator(LoginLocators.standard.submitButton);
    this.standardErrorMessage = page.locator(LoginLocators.standard.errorMessage);
    this.standardLogo = page.locator(LoginLocators.standard.logo);

    // Nursery Login bindings
    this.nurseryUsernameInput = page.locator(LoginLocators.nursery.usernameInput);
    this.nurseryPasswordInput = page.locator(LoginLocators.nursery.passwordInput);
    this.nurserySubmitButton = page.locator(LoginLocators.nursery.submitButton);
    this.nurseryLogo = page.locator(LoginLocators.nursery.logo);
    this.nurseryTitle = page.locator(LoginLocators.nursery.title);
    this.rememberMeCheckbox = page.locator(LoginLocators.nursery.rememberMeCheckbox);
    this.forgotPasswordLink = page.locator(LoginLocators.nursery.forgotPasswordLink);
    this.passwordToggleIcon = page.locator(LoginLocators.nursery.passwordToggleIcon);
    this.visibilityOnIcon = page.locator(LoginLocators.nursery.visibilityOnIcon);
    this.visibilityOffIcon = page.locator(LoginLocators.nursery.visibilityOffIcon);
    this.usernameError = page.locator(LoginLocators.nursery.usernameError);
    this.passwordError = page.locator(LoginLocators.nursery.passwordError);
    this.toastNotification = page.locator(LoginLocators.nursery.toastNotification);
    this.toastDescription = page.locator(LoginLocators.nursery.toastDescription);
  }

  // --- NAVIGATION METHODS ---

  async navigateToStandard(companySlug: string = 'evergreen'): Promise<void> {
    await this.page.goto(`/taskflow/${companySlug}/login`);
    // Wait for elements dynamically to avoid hardcoded waits and ensure stability
    await WaitHelper.waitForVisible(this.standardUsernameInput);
  }

  async navigateToNursery(companySlug: string = 'evergreen'): Promise<void> {
    await this.page.goto(`/nursery/${companySlug}/login`);
    // Wait for elements dynamically to avoid hardcoded waits and ensure stability
    await WaitHelper.waitForVisible(this.nurseryUsernameInput);
  }

  // --- ACTIONS ---

  async enterUsername(username: string, portal: 'standard' | 'nursery'): Promise<void> {
    const input = portal === 'standard' ? this.standardUsernameInput : this.nurseryUsernameInput;
    await input.clear();
    await input.fill(username);
  }

  async enterPassword(password: string, portal: 'standard' | 'nursery'): Promise<void> {
    const input = portal === 'standard' ? this.standardPasswordInput : this.nurseryPasswordInput;
    await input.clear();
    await input.fill(password);
  }

  async toggleRememberMe(): Promise<void> {
    await this.rememberMeCheckbox.click();
  }

  async togglePasswordVisibility(): Promise<void> {
    await this.passwordToggleIcon.click();
  }

  async clickForgotPassword(): Promise<void> {
    await this.forgotPasswordLink.click();
  }

  async clickLogo(portal: 'standard' | 'nursery'): Promise<void> {
    const logo = portal === 'standard' ? this.standardLogo : this.nurseryLogo;
    await logo.click();
  }

  async clickSubmit(portal: 'standard' | 'nursery'): Promise<void> {
    const button = portal === 'standard' ? this.standardSubmitButton : this.nurserySubmitButton;
    await button.click();
  }

  // --- COMPOSITE FLOWS ---

  async loginStandard(username: string, password: string, companySlug: string = 'evergreen'): Promise<void> {
    await this.navigateToStandard(companySlug);
    await this.enterUsername(username, 'standard');
    await this.enterPassword(password, 'standard');
    await this.clickSubmit('standard');
  }

  /**
   * Generic login() — fills and submits the standard portal form.
   * Use when the spec's beforeEach has already navigated to the login page.
   */
  async login(username: string, password: string): Promise<void> {
    await this.enterUsername(username, 'standard');
    await this.enterPassword(password, 'standard');
    await this.clickSubmit('standard');
  }

  async loginNursery(
    username: string,
    password: string,
    companySlug: string = 'evergreen',
    rememberMe: boolean = false
  ): Promise<void> {
    await this.navigateToNursery(companySlug);
    await this.enterUsername(username, 'nursery');
    await this.enterPassword(password, 'nursery');
    if (rememberMe) {
      const checked = await this.rememberMeCheckbox.isChecked();
      if (!checked) await this.toggleRememberMe();
    } else {
      const checked = await this.rememberMeCheckbox.isChecked();
      if (checked) await this.toggleRememberMe();
    }
    await this.clickSubmit('nursery');
  }

  // --- GETTERS FOR ASSERTIONS ---

  async getFormErrorMessage(): Promise<string | null> {
    if (await this.standardErrorMessage.isVisible()) {
      return await this.standardErrorMessage.textContent();
    }
    return null;
  }

  async getInlineUsernameError(): Promise<string> {
    await WaitHelper.waitForVisible(this.usernameError);
    return (await this.usernameError.textContent()) || '';
  }

  async getInlinePasswordError(): Promise<string> {
    await WaitHelper.waitForVisible(this.passwordError);
    return (await this.passwordError.textContent()) || '';
  }

  async getToastErrorMessage(): Promise<string> {
    await WaitHelper.waitForVisible(this.toastNotification);
    return (await this.toastDescription.textContent()) || '';
  }

  async isSubmitButtonDisabled(portal: 'standard' | 'nursery'): Promise<boolean> {
    const button = portal === 'standard' ? this.standardSubmitButton : this.nurserySubmitButton;
    return await button.isDisabled();
  }

  async getSubmitButtonText(portal: 'standard' | 'nursery'): Promise<string> {
    const button = portal === 'standard' ? this.standardSubmitButton : this.nurserySubmitButton;
    return (await button.textContent()) || '';
  }

  async getUsernamePlaceholder(portal: 'standard' | 'nursery'): Promise<string | null> {
    const input = portal === 'standard' ? this.standardUsernameInput : this.nurseryUsernameInput;
    return await input.getAttribute('placeholder');
  }

  async getPasswordPlaceholder(portal: 'standard' | 'nursery'): Promise<string | null> {
    const input = portal === 'standard' ? this.standardPasswordInput : this.nurseryPasswordInput;
    return await input.getAttribute('placeholder');
  }
}
