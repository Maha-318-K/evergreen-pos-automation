import { test as base, expect } from './networkFixture';
import { LoginPage } from '../pages/auth/loginPage';
import { POSPage } from '../pages/pos/posPage';
import { POSAssertions } from '../assertions/posAssertions';

type Fixtures = {
  loginPage: LoginPage;
  posPage: POSPage;
  posAssertions: POSAssertions;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },
  posPage: async ({ page }, use) => {
    const posPage = new POSPage(page);
    await use(posPage);
  },
  posAssertions: async ({ page }, use) => {
    const posAssertions = new POSAssertions(page);
    await use(posAssertions);
  },
});

export { expect };
