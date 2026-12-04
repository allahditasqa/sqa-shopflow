# Test Strategy: ShopFlow

ShopFlow is a small sample shop built for this repository. This strategy shows how its quality is planned, tested and released.

## 1. Goals
- A user can sign in and place an order, and the stored money and stock data are correct.
- A user can never see or change another user's data.
- The main journey works with a keyboard and meets WCAG 2.1 AA (automated rules).

## 2. Scope
| In scope | Out of scope (and why) |
|---|---|
| Login, product search, order creation, order lookup | Payments (the app has none) |
| Database integrity (SQLite) | Load and performance (see my k6 and JMeter repositories) |
| Basic application security checks | Penetration testing (needs a specialist) |
| Automated accessibility checks | Screen reader testing (manual, not done yet) |
| Chromium | Firefox, Safari, mobile browsers (not run yet) |

## 3. Risk-based testing
Risk score = likelihood (1-3) x impact (1-3). See [RISK_REGISTER.md](RISK_REGISTER.md).

| Score | Level | Test depth |
|---|---|---|
| 6-9 | High | Positive, negative and database checks; blocks the release |
| 3-4 | Medium | Positive and main negative cases; release needs a decision |
| 1-2 | Low | One or two checks; can be released as a known issue |

## 4. Test levels and types
| Type | Folder | Tool |
|---|---|---|
| API | `tests/api` | Playwright request |
| SQL / database | `tests/db` | `node:sqlite` queries (JOIN, GROUP BY, HAVING, LEFT JOIN) |
| Security | `tests/security` | Playwright (authentication, IDOR, SQL injection, headers, lockout) |
| UI | `tests/ui` | Playwright |
| Accessibility | `tests/accessibility` | axe-core and keyboard checks |

Most checks sit at API and database level because they are fast and stable. UI tests cover only the main journeys.

## 5. Environment and data
- Local app on `127.0.0.1:3100`; the database is recreated on every start.
- Demo accounts and products are seeded in `app/db.js`. No real data is used.

## 6. Entry and exit criteria
**Entry:** the app starts, type check passes, test cases are traceable to automated tests.

**Exit:**
1. All high-risk tests pass.
2. No open defect with severity Critical or High.
3. Every open defect is logged with a decision.

## 7. Defect handling
Severity is Critical, High, Medium or Low. Known defects stay in the suite as `test.fail()`, so the run turns red once a defect is fixed and the log needs an update. See [DEFECT_LOG.md](DEFECT_LOG.md).

## 8. Quality gates in CI
Type check, traceability check and all tests run on every push and pull request.

## 9. Test review checklist
- Does the test name carry an ID and a risk level?
- Does it fail when the behaviour breaks?
- Is it independent of test order?
- Are locators based on roles and labels?
- Does it check the data, not only the status code?
