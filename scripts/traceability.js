// Builds docs/TEST_CASES.csv from the test titles and fails on gaps against the risk register.
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const files = fs.readdirSync(path.join(root, 'tests'), { recursive: true }).filter((f) => f.endsWith('.spec.ts'));
const cases = new Map();

for (const file of files) {
  const source = fs.readFileSync(path.join(root, 'tests', file), 'utf8');
  for (const [, id, title, risk] of source.matchAll(/test\('(TC-[A-Z0-9]+-\d+) (.+?) @(?:smoke @)?risk-(\w+)'/g)) {
    cases.set(id, { title, risk, file });
  }
  // Data-driven cases declare their ids in an array.
  for (const [, id, value] of source.matchAll(/\['(TC-[A-Z0-9]+-\d+)', (-?[\d.]+)\]/g)) {
    cases.set(id, { title: `quantity ${value} is rejected`, risk: 'medium', file });
  }
}

const register = fs.readFileSync(path.join(root, 'docs', 'RISK_REGISTER.md'), 'utf8');
const planned = new Set(register.match(/TC-[A-Z0-9]+-\d+/g));
const missing = [...planned].filter((id) => !cases.has(id));
const unplanned = [...cases.keys()].filter((id) => !planned.has(id));
// Database checks that back several risks are listed here rather than in one risk row.
const supporting = new Set(['TC-DB-001', 'TC-DB-005', 'TC-DB-006', 'TC-SEC-005']);
const orphan = unplanned.filter((id) => !supporting.has(id));

const rows = [...cases].sort(([a], [b]) => a.localeCompare(b))
  .map(([id, c]) => [id, c.title, c.risk, `tests/${c.file.replaceAll('\\', '/')}`].map((v) => `"${v.replaceAll('"', '""')}"`).join(','));
fs.writeFileSync(path.join(root, 'docs', 'TEST_CASES.csv'), ['ID,Title,Risk,Automated in', ...rows].join('\n') + '\n');

console.log(`${cases.size} test cases, ${planned.size} referenced by risks`);
if (missing.length || orphan.length) {
  console.error('Missing tests:', missing, 'Tests without a risk:', orphan);
  process.exit(1);
}
