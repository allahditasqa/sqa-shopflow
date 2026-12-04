# SQA ShopFlow: risk-based testing sample project

![CI](https://github.com/allahditasqa/sqa-shopflow/actions/workflows/ci.yml/badge.svg)

A small shop app and the complete quality process around it: test strategy, risk register, Agile working model, SQL/database, API, UI, security and accessibility tests, defect log and release sign-off.

> This is a **portfolio sample**. The app, the sprint and the data are made for demonstration, and the two open defects are seeded on purpose.

## Results
| Metric | Value |
|---|---|
| Automated tests | 26 (24 passing, 2 seeded defects as expected failures) |
| High-risk tests | 14 of 14 passing |
| Release decision | [Conditional sign-off](docs/RELEASE_SIGNOFF.md) |

## Documents
| Topic | File |
|---|---|
| Test strategy and risk-based approach | [docs/TEST_STRATEGY.md](docs/TEST_STRATEGY.md) |
| Risk register with test coverage | [docs/RISK_REGISTER.md](docs/RISK_REGISTER.md) |
| Agile: user stories, DoR, DoD, ceremonies | [docs/AGILE.md](docs/AGILE.md) |
| Test cases (generated from the code) | [docs/TEST_CASES.csv](docs/TEST_CASES.csv) |
| Defect log | [docs/DEFECT_LOG.md](docs/DEFECT_LOG.md) |
| Release sign-off | [docs/RELEASE_SIGNOFF.md](docs/RELEASE_SIGNOFF.md) |

## What is tested
| Area | Examples |
|---|---|
| SQL / database | JOIN, GROUP BY/HAVING and LEFT JOIN checks, transaction rollback, password hashing |
| API | Login, server-side totals, invalid quantities, search |
| Security | Authentication, IDOR, SQL injection, security headers, login lockout |
| Accessibility | axe-core (WCAG 2.1 AA rules), keyboard-only sign-in |
| UI | Sign in, error message, place an order |

## Run it
Needs Node.js 24 or newer.

```bash
npm ci
npx playwright install chromium
npm run typecheck
npm run trace     # risk register vs tests, writes the test case CSV
npm test
npm run signoff   # sign-off report from the last run
```

`npm run test:smoke` runs the smoke set. `npm start` opens the app on http://127.0.0.1:3100.

## Stack
Playwright, TypeScript, axe-core, Node.js, SQLite, GitHub Actions.
