import { test } from '../fixtures/authFixture';
import loginData from '../testdata/loginData.json';

test.describe('Evergreen Login Module', () => {

  test.beforeEach(async ({ page }) => {

    await page.goto(
      `/taskflow/${loginData.companies.standard}/login`
    );

  });

  test(
    'TC_LOGIN_001 - Verify valid admin login @smoke @regression',

    async ({
      loginPage,
      loginAssertions
    }) => {

      await loginPage.login(
        process.env.LOGIN_EMAIL!,
        process.env.LOGIN_PASSWORD!
      );

      await loginAssertions.verifyLoginSuccess();

    }
  );

  test(
    'TC_LOGIN_002 - Verify invalid password login @regression',

    async ({
      loginPage,
      loginAssertions
    }) => {

      const invalidUser =
        loginData.invalidCredentials.incorrectPassword;

      await loginPage.login(
        invalidUser.username,
        invalidUser.password
      );

      await loginAssertions.verifyInvalidLoginError();

    }
  );

  test(
    'TC_LOGIN_003 - Verify invalid email format @regression',

    async ({
      loginPage,
      loginAssertions
    }) => {

      const invalidEmail =
        loginData.invalidCredentials.invalidEmailFormat;

      await loginPage.login(
        invalidEmail.username,
        invalidEmail.password
      );

      await loginAssertions.verifyValidationError();

    }
  );

  test(
    'TC_LOGIN_004 - Verify SQL Injection login attempt @security',

    async ({
      loginPage,
      loginAssertions
    }) => {

      const sqlPayload =
        loginData.invalidCredentials.sqlInjection;

      await loginPage.login(
        sqlPayload.username,
        sqlPayload.password
      );

      await loginAssertions.verifyInvalidLoginError();

    }
  );

  test(
    'TC_LOGIN_005 - Verify XSS login attempt @security',

    async ({
      loginPage,
      loginAssertions
    }) => {

      const xssPayload =
        loginData.invalidCredentials.xssPayload;

      await loginPage.login(
        xssPayload.username,
        xssPayload.password
      );

      await loginAssertions.verifyInvalidLoginError();

    }
  );

});