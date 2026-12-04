// Writes docs/RELEASE_SIGNOFF.md from the results of the last real test run.
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const report = JSON.parse(fs.readFileSync(path.join(root, 'test-results', 'results.json'), 'utf8'));
const tests = [];
const walk = (suite) => {
  for (const spec of suite.specs || []) {
    for (const t of spec.tests) {
      tests.push({ title: spec.title, ok: spec.ok, known: t.expectedStatus === 'failed', skipped: t.status === 'skipped' });
    }
  }
  (suite.suites || []).forEach(walk);
};
report.suites.forEach(walk);

const skipped = tests.filter((t) => t.skipped);
const failed = tests.filter((t) => !t.ok);
const known = tests.filter((t) => t.ok && t.known);
const passed = tests.length - failed.length - known.length - skipped.length;
const highRisk = tests.filter((t) => t.title.includes('@risk-high'));
const highOk = highRisk.filter((t) => t.ok && !t.known && !t.skipped).length;
const decision = failed.length || skipped.length || highOk !== highRisk.length ? 'Not signed off'
  : known.length ? 'Conditional sign-off' : 'Signed off';

fs.writeFileSync(path.join(root, 'docs', 'RELEASE_SIGNOFF.md'), `# Release Sign-off: ShopFlow

Generated from the test run of ${report.stats.startTime.slice(0, 10)} (\`npm test\`, Chromium).

**Decision: ${decision}**

| Metric | Value |
|---|---|
| Tests run | ${tests.length} |
| Passed | ${passed} |
| Known defects (expected failures) | ${known.length} |
| Unexpected failures | ${failed.length} |
| High-risk tests passed | ${highOk} of ${highRisk.length} |
| Run time | ${(report.stats.duration / 1000).toFixed(1)} s |

## Open defects
${known.map((t) => `- ${t.title.replace(/ @\S+/g, '')}`).join('\n') || '- None'}

See [DEFECT_LOG.md](DEFECT_LOG.md).

## Not covered
Firefox, Safari, mobile browsers, load testing, penetration testing and screen reader testing.
`);
console.log(`${decision}: ${passed} passed, ${known.length} known, ${failed.length} failed, high-risk ${highOk}/${highRisk.length}`);
