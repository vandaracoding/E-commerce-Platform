# PrismTech — Phase 3 Integration Test Plan

## 1. Objective

Verify the functionality, security, reliability and database integrity of PrismTech v3.0.0 before release.

## 2. Testing Environment

- Backend: Node.js and Express
- Frontend: React and Vite
- Database: Microsoft SQL Server
- Testing database: E_commerce_Test
- Testing API: http://localhost:4001/api
- Frontend preview: http://localhost:4173
- API testing tool: Postman
- Database testing tool: SSMS

## 3. Test Scenarios

| Test ID  | Module         | Test Scenario                     | Expected Result                     |
| -------- | -------------- | --------------------------------- | ----------------------------------- |
| AUTH-001 | Authentication | Administrator login               | Login successful                    |
| AUTH-002 | Authentication | Customer login                    | Login successful                    |
| AUTH-003 | Authentication | Invalid credentials               | Request rejected                    |
| AUTH-004 | Authorization  | Customer accesses admin operation | Access denied                       |
| PRD-001  | Products       | Create product                    | Product created                     |
| PRD-002  | Products       | Duplicate SKU                     | Request rejected                    |
| PRD-003  | Products       | Verify initial stock              | Stock equals zero                   |
| PRD-004  | Products       | Direct stock modification         | Stock unchanged or request rejected |
| CART-001 | Cart           | Add product                       | Product added                       |
| CART-002 | Cart           | Update quantity                   | Quantity updated                    |
| CART-003 | Cart           | Remove product                    | Product removed                     |
| CART-004 | Cart           | Exceed available stock            | Request rejected                    |
| WISH-001 | Wishlist       | Add product                       | Product saved                       |
| WISH-002 | Wishlist       | Add duplicate product             | No duplicate record                 |
| WISH-003 | Wishlist       | Remove product                    | Product removed                     |
| CHK-001  | Checkout       | Valid checkout                    | Order created                       |
| CHK-002  | Checkout       | Insufficient stock                | Request rejected                    |
| PAY-001  | Payment        | Cash on delivery                  | Payment recorded                    |
| PAY-002  | Payment        | Simulated payment                 | Payment processed                   |
| ORD-001  | Orders         | Customer order history            | Own orders returned                 |
| ORD-002  | Orders         | Administrator updates status      | Valid status updated                |
| ORD-003  | Orders         | Cancel order                      | Inventory restored                  |
| ORD-004  | Orders         | Repeat cancellation               | No duplicate stock restoration      |
| INV-001  | Inventory      | Stock in                          | Stock increased                     |
| INV-002  | Inventory      | Stock out                         | Stock decreased                     |
| INV-003  | Inventory      | Negative stock prevention         | Request rejected                    |
| INV-004  | Inventory      | Inventory reconciliation          | No discrepancies                    |
| CON-001  | Concurrency    | Simultaneous checkout             | Overselling prevented               |
| DB-001   | Database       | Integrity verification            | No unexpected violations            |
| UI-001   | Frontend       | Production build                  | Build successful                    |
| UI-002   | Frontend       | Production preview                | Application functional              |

## 4. Acceptance Criteria

- All critical test scenarios must pass.
- No unauthorized administrative access.
- No negative inventory balances.
- No duplicate inventory restoration.
- No unexplained database reconciliation differences.
- Frontend production build must succeed.
- No unresolved critical defects.

## 5. Test Results

Actual execution results must be recorded in TEST_RESULTS.md.

Unexecuted tests must be marked as NOT RUN rather than PASS.
