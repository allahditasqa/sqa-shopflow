# Defect Log

Both defects were **seeded on purpose** to demonstrate reporting and triage.

| ID | Title | Severity | Priority | Status | Steps | Expected | Actual | Test |
|---|---|---|---|---|---|---|---|---|
| DEF-001 | Product search does not ignore surrounding spaces | Low | P3 | Open (seeded) | `GET /api/products?q=%20Mouse%20` | Mouse is returned | Empty list | TC-API-008 |
| DEF-002 | Hint text on the sign-in page has low contrast | Medium | P2 | Open (seeded) | Open `/`, run axe-core | Contrast meets WCAG 2.1 AA | `color-contrast` violation | TC-A11Y-002 |
