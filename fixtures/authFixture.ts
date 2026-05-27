import { test as base, expect } from './networkFixture';

import { LoginPage } from '../pages/auth/loginPage';

import { LoginAssertions }
from '../assertions/loginAssertions';

type Fixtures = {

  loginPage: LoginPage;

  loginAssertions: LoginAssertions;

};

export const test = base.extend<Fixtures>({

  loginPage: async ({ page }, use) => {

    const loginPage = new LoginPage(page);

    await use(loginPage);

  },

  loginAssertions: async ({ page }, use) => {

    const loginAssertions =
      new LoginAssertions(page);

    await use(loginAssertions);

  },

});

export { expect };