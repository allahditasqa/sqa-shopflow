# Agile Working Model (sample sprint)

A worked example of how testing fits into a two-week Scrum sprint for ShopFlow. It is a sample, not a record of a real team.

## User stories and acceptance criteria

**US-01 Sign in** - As a shopper I want to sign in so that I can order.
- Given a valid account, when I sign in, then I see the products. (TC-UI-001, TC-API-001)
- Given a wrong password, when I sign in, then I see an error. (TC-UI-002, TC-API-002)
- Given 5 failed attempts, when I try again, then I am blocked. (TC-SEC-006)

**US-02 Place an order** - As a shopper I want to buy a product.
- Given stock is available, when I order, then total and stock are correct. (TC-API-003, TC-DB-001, TC-DB-002)
- Given not enough stock, when I order, then nothing is saved. (TC-DB-003)

**US-03 Privacy** - As a shopper I want my orders to stay private.
- Given another user's order id, when I open it, then I get "Not found". (TC-SEC-002)

## Definition of Ready
- Acceptance criteria are written and testable.
- Risk level is agreed.
- Test data and environment needs are known.

## Definition of Done
- Code reviewed and merged.
- Acceptance criteria covered by tests.
- High-risk tests pass in CI.
- Defects logged with a decision.

## QA work in each ceremony
| Ceremony | QA contribution |
|---|---|
| Refinement | Question acceptance criteria, name risks |
| Planning | Estimate test effort, plan test data |
| Daily stand-up | Report blockers and defects that block testing |
| Review | Show test results and open risks |
| Retrospective | Bring one process improvement, with an owner |
