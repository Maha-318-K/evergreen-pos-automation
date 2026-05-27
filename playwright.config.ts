import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

import { defineConfig, devices } from '@playwright/test';

// Singleton setup: Only run once in the main process
if (!process.env.ALLURE_OUTPUT_DIR) {
  const date = new Date();
  const timestamp = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}_${String(date.getHours()).padStart(2, '0')}-${String(date.getMinutes()).padStart(2, '0')}-${String(date.getSeconds()).padStart(2, '0')}`;
  const allureDir = `allure-results/run_${timestamp}`;
  process.env.ALLURE_OUTPUT_DIR = allureDir;

  fs.mkdirSync(allureDir, { recursive: true });

  const testerName = process.env.TESTER_NAME || 'Unknown';
  const environment = process.env.ENV || 'staging';
  
  const envProperties = `Tester=${testerName}\nEnvironment=${environment}\nExecution_Time=${date.toISOString()}\nOS=${process.platform}\n`;
  fs.writeFileSync(path.join(allureDir, 'environment.properties'), envProperties);
  
  console.log(`\n[Allure] Results will be saved to: ${allureDir}`);
  console.log(`[Allure] Execution registered to Tester: ${testerName}\n`);
}

const env = process.env.ENV || 'qa';

dotenv.config({
  path: `./config/${env}.env`,
});

console.log('Running Environment:', env);
console.log('Base URL:', process.env.BASE_URL);

export default defineConfig({

  testDir: './tests',

  fullyParallel: true,

  forbidOnly: !!process.env.CI,

  retries: 1,

  workers: 2,

  timeout: 60000,
  
  expect: {
    timeout: 10000,
  },

  reporter: [
    ['html'],
    ['list'],
    ['allure-playwright', { 
      detail: true, 
      resultsDir: process.env.ALLURE_OUTPUT_DIR || 'allure-results',
      suiteTitle: false 
    }]
  ],

  use: {
    baseURL: process.env.BASE_URL,
    headless: true,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 30000,
    navigationTimeout: 60000,
  },

  projects: [

    {
      name: 'chromium',

      use: {
        ...devices['Desktop Chrome'],
      },

    },

  ],

});