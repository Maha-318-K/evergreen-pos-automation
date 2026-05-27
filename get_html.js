const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('https://test.pos.evergreenfarmsusa.com/login');
  
  // Login
  await page.fill('#username', 'mahatester@yopmail.com');
  await page.fill('#password', 'Maha@123');
  await page.click('button[type="submit"]');
  
  // Wait for login
  await page.waitForTimeout(3000);
  
  // Find everything containing "log" or "Log"
  const elements = await page.$$eval('*', els => 
    els.map(el => ({ tag: el.tagName, text: el.textContent.trim(), id: el.id, class: el.className }))
       .filter(e => e.text.toLowerCase().includes('logout') || e.text.toLowerCase().includes('log out'))
  );
  
  console.log(JSON.stringify(elements, null, 2));
  
  // Try clicking something that says Logout
  try {
    await page.getByText(/Logout/i, { exact: false }).first().click({ timeout: 2000 });
    console.log("Clicked Logout successfully!");
    await page.waitForTimeout(1000);
    
    const popupHtml = await page.content();
    fs.writeFileSync('popup.html', popupHtml);
    console.log("Dumped popup HTML!");
  } catch (e) {
    console.log("Could not click logout:", e.message);
  }
  
  await browser.close();
})();
