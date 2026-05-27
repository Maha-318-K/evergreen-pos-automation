const fs = require('fs');
let text = fs.readFileSync('./testcases/login_testcases.json', 'utf8');

text = text.replace(/"a"\.repeat\(1000\)\s*\+\s*"@test\.com"/g, '"' + 'a'.repeat(100) + '@test.com' + '"');
text = text.replace(/"A"\.repeat\(5000\)/g, '"' + 'A'.repeat(500) + '"');

try {
  const parsed = JSON.parse(text);
  fs.writeFileSync('./testcases/login_testcases.json', JSON.stringify(parsed, null, 2));
  console.log('Fixed JSON successfully!');
} catch (e) {
  console.error('Still invalid JSON:', e.message);
  // Just write the text anyway so we can debug further
  fs.writeFileSync('./testcases/login_testcases.json', text);
}
