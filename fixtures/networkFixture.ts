import { test as base } from '@playwright/test';

type NetworkLog = {
  url: string;
  method: string;
  status: number;
  requestBody: string | null;
  responseBody: string | null;
};

type NetworkFixture = {
  networkLogs: void;
};

export const test = base.extend<NetworkFixture>({
  networkLogs: [async ({ page }, use, testInfo) => {
    const logs: NetworkLog[] = [];

    page.on('response', async (response) => {
      // We only care about API requests or specific types, but capturing all is safer
      // though we might want to filter out static assets like images/css to save memory
      const url = response.url();
      if (url.includes('.png') || url.includes('.jpg') || url.includes('.css') || url.includes('.woff') || url.includes('.svg')) {
        return;
      }

      try {
        const request = response.request();
        const requestBody = request.postData();
        // Some responses might fail to read body if it's a redirect or non-text
        const responseBody = await response.text().catch(() => 'Could not read response body');
        
        logs.push({
          url,
          method: request.method(),
          status: response.status(),
          requestBody,
          responseBody
        });
      } catch (e) {
        // Ignore parsing errors for unfinished requests
      }
    });

    await use();

    // After test ends, check if it failed
    if (testInfo.status === 'failed' || testInfo.status === 'timedOut') {
      const formattedLogs = logs.map(log => 
        `========================================\n` +
        `METHOD: ${log.method}\n` +
        `URL: ${log.url}\n` +
        `STATUS: ${log.status}\n` +
        `REQUEST BODY: ${log.requestBody || 'None'}\n` +
        `RESPONSE BODY:\n${log.responseBody}\n` +
        `========================================\n`
      ).join('\n');

      if (formattedLogs.length > 0) {
        await testInfo.attach('Network Logs (Failed API Calls)', {
          body: formattedLogs,
          contentType: 'text/plain'
        });
      }
    }
  }, { auto: true }] // auto: true means it runs automatically for every test!
});

export { expect } from '@playwright/test';
