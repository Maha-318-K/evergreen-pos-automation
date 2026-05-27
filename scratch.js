const fs = require('fs');
const data = JSON.parse(fs.readFileSync('testcases/login_testcases.json', 'utf8'));

const summary = {
  total: data.length,
  smoke: [],
  regression: [],
  sanity: [],
  security: [],
  api: []
};

data.forEach(tc => {
  const tags = tc.tags.map(t => t.toLowerCase());
  const entry = { id: tc.tc_id, scenario: tc.scenario };
  if (tags.includes('smoke')) summary.smoke.push(entry);
  if (tags.includes('regression')) summary.regression.push(entry);
  if (tags.includes('sanity')) summary.sanity.push(entry);
  if (tags.includes('security')) summary.security.push(entry);
  if (tags.includes('api')) summary.api.push(entry);
});

fs.writeFileSync('scratch_categorized.json', JSON.stringify(summary, null, 2));
console.log('Total TCs:', data.length);
console.log('Smoke:', summary.smoke.length);
console.log('Regression:', summary.regression.length);
console.log('Sanity:', summary.sanity.length);
console.log('Security:', summary.security.length);
console.log('API:', summary.api.length);
