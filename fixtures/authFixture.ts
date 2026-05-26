import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/auth/loginPage';
import { LoginAssertions } from '../assertions/loginAssertions';

type Fixtures = {
  loginPage: LoginPage;
  loginAssertions: LoginAssertions;
};

export const test = base.extend<Fixtures>({

  loginPage: async ({ page }, use) => {

    const loginPage = new LoginPage(page);

    await use(loginPage);

  },

  loginAssertions: async ({ page, loginPage }, use) => {

    const loginAssertions = new LoginAssertions(page, loginPage);

    await use(loginAssertions);

  },

});

export { expect };