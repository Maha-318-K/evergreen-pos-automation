const fs = require('fs');
const path = require('path');

const raw = JSON.parse(fs.readFileSync('testcases/login_testcases.json', 'utf8'));
const tests = raw.all_test_cases.filter(tc => tc.automation);

const testTemplate = (tc) => {
  const type = tc.type || 'Generic';
  const priority = tc.priority || 'Medium';
  const title = `${tc.id} - ${tc.title.replace(/'/g, "\\'")} @${type.toLowerCase()}`;
  let body = '';

  const isNegative = type === 'Negative' || type === 'Validation';
  const isPositive = type === 'Functional';
  const isSession = type === 'Session';
  const isUI = type === 'UI';

  let email = tc.testData?.email || tc.testData?.username || '';
  let phone = tc.testData?.phone || '';
  let password = tc.testData?.password || '';
  let rememberMe = tc.testData?.rememberMe ? 'true' : 'false';

  // Format inputs
  email = email ? `'${email.replace(/'/g, "\\'")}'` : "''";
  phone = phone ? `'${phone.replace(/'/g, "\\'")}'` : "''";
  password = password ? `'${password.replace(/'/g, "\\'")}'` : "''";

  let input = tc.testData?.phone ? phone : email;

  if (isNegative) {
    body = `
    await loginPage.navigateToLogin();
    await loginPage.login(${input}, ${password}, ${rememberMe});
    // For negative tests, we expect it to stay on the login page or show an error
    await expect(page).toHaveURL(/login/);
`;
  } else if (isPositive) {
    body = `
    await loginPage.navigateToLogin();
    await loginPage.login(${input}, ${password}, ${rememberMe});
    await loginAssertions.verifyLoginSuccess();
    await loginAssertions.verifyTokenExistsInStorage();
`;
  } else if (isSession) {
    if (tc.title.toLowerCase().includes('logout')) {
      body = `
    await loginPage.navigateToLogin();
    await loginPage.login(${input}, ${password}, ${rememberMe});
    await loginAssertions.verifyLoginSuccess();
    await loginPage.clearSession();
    await loginAssertions.verifyTokenCleared();
`;
    } else {
      body = `
    await loginPage.navigateToLogin();
    await loginPage.login(${input}, ${password}, ${rememberMe});
    await loginAssertions.verifyLoginSuccess();
    await page.reload();
    await loginAssertions.verifyLoginSuccess();
`;
    }
  } else {
    body = `
    // Generic fallback for unmapped scenario
    await loginPage.navigateToLogin();
`;
  }

  return `
  test('${title}', async ({ page, request, loginPage, loginAssertions }) => {
    // Expected Result: ${tc.expectedResult ? tc.expectedResult.replace(/'/g, "\\'") : ''}
    ${body.trim()}
  });
`;
};

const fileHeader = `import { expect } from '@playwright/test';
import { test } from '../../fixtures/authFixture';

test.describe('Evergreen Login Module - Auto Generated', () => {
`;
const fileFooter = `});\n`;

function buildSuite(tests) {
  const cases = tests.map(testTemplate).join('\n');
  return fileHeader + cases + fileFooter;
}

const outDir = 'tests';
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

// Mapping priority to test suites (since tags are removed in the new JSON)
// Smoke = Critical
// Sanity = Critical + High
// Regression = All automated tests

const smokeTests = tests.filter(tc => tc.priority === 'Critical');
const sanityTests = tests.filter(tc => tc.priority === 'Critical' || tc.priority === 'High');
const regressionTests = tests; // All automated tests

const mappings = [
  { folder: 'smoke', fileName: 'login.smoke.spec.ts', tests: smokeTests },
  { folder: 'sanity', fileName: 'login.sanity.spec.ts', tests: sanityTests },
  { folder: 'regression', fileName: 'login.regression.spec.ts', tests: regressionTests },
  { folder: 'all', fileName: 'login.all.spec.ts', tests: tests }
];

mappings.forEach(({ folder, fileName, tests }) => {
  const dirPath = path.join(outDir, folder);
  if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
  const suiteCode = buildSuite(tests);
  fs.writeFileSync(path.join(dirPath, fileName), suiteCode);
});

console.log('Successfully generated smoke, sanity, regression, and all spec files based on priority!');
