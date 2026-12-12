# PrismTech — Phase 4.2.2 SQL Dashboard Validation

## 1. Test Environment

| Item               | Value                         |
| ------------------ | ----------------------------- |
| Project            | PrismTech E-Commerce Platform |
| Milestone          | Phase 4.2.2                   |
| Database engine    | SQL Server 2022               |
| Test database      | E_commerce_Test               |
| Business timezone  | Asia/Phnom_Penh               |
| Timestamp storage  | UTC — verify locally          |
| Reporting currency | USD                           |
| Test date          | Pending                       |
| Tested by          | Pending                       |
| Git commit         | Pending                       |

## 2. SQL Deliverables

| Script                                   | Status  |
| ---------------------------------------- | ------- |
| 000_dashboard_schema_check.sql           | Pending |
| 001_admin_dashboard_summary.sql          | Pending |
| 002_admin_dashboard_order_trend.sql      | Pending |
| 003_admin_dashboard_order_status.sql     | Pending |
| 004_admin_dashboard_inventory_alerts.sql | Pending |
| 005_admin_dashboard_recent_orders.sql    | Pending |
| 006_admin_dashboard_reconciliation.sql   | Pending |
| 007_admin_dashboard_index_review.sql     | Pending |

## 3. Reporting Rules

Financial and order indicators use the selected order creation date range.

Payment and order statuses reflect their current state.

Customer registration indicators use the selected user creation date range.

Current customer totals and inventory balances are not historical snapshots.

Financial aggregation is restricted to USD orders and matching USD payments.

Recorded simulated payments are not real cash settlements.

## 4. SQL Integrity Tests

| Test ID     | Description                      | Actual Result |
| ----------- | -------------------------------- | ------------- |
| DASH-SQL-01 | Order status validity            | Pending       |
| DASH-SQL-02 | Inventory value validity         | Pending       |
| DASH-SQL-03 | Payment references               | Pending       |
| DASH-SQL-04 | Currency consistency             | Pending       |
| DASH-SQL-05 | COD delivery rule                | Pending       |
| DASH-SQL-06 | Cancelled order payments         | Pending       |
| DASH-SQL-07 | Order item existence             | Pending       |
| DASH-SQL-08 | Order subtotal reconciliation    | Pending       |
| DASH-SQL-09 | Overpayment validation           | Pending       |
| DASH-SQL-10 | Order user references            | Pending       |
| DASH-SQL-11 | Inventory classification         | Pending       |
| DASH-SQL-12 | Gross order value reconciliation | Pending       |
| DASH-SQL-13 | Date boundary behavior           | Pending       |
| DASH-SQL-14 | Payment status validation        | Pending       |

## 5. Test Summary

| Metric                        | Actual           |
| ----------------------------- | ---------------- |
| Total defined integrity tests | 14               |
| Passed tests                  | Not yet recorded |
| Failed tests                  | Not yet recorded |
| Overall status                | Pending          |

## 6. KPI Reconciliation

| Validation                                          | Result  |
| --------------------------------------------------- | ------- |
| Summary and trend order counts match                | Pending |
| Summary and trend order values match                | Pending |
| Summary and status counts match                     | Pending |
| Gross order value reconciles                        | Pending |
| Outstanding order value reconciles                  | Pending |
| Inventory classifications reconcile                 | Pending |
| Repeat customers do not exceed purchasing customers | Pending |

## 7. Date Filter Testing

| Scenario                  | Result  |
| ------------------------- | ------- |
| Single-day reporting      | Pending |
| Seven-day reporting       | Pending |
| Thirty-day reporting      | Pending |
| Monthly reporting         | Pending |
| Annual reporting          | Pending |
| Empty reporting period    | Pending |
| Invalid date range        | Pending |
| Invalid chart granularity | Pending |

## 8. Performance Measurements

| Query             | Logical Reads | Elapsed Time |
| ----------------- | ------------- | ------------ |
| Dashboard summary | Pending       | Pending      |
| Order trend       | Pending       | Pending      |
| Order status      | Pending       | Pending      |
| Inventory alerts  | Pending       | Pending      |
| Recent orders     | Pending       | Pending      |

## 9. Index Review

Existing indexes must be inspected before introducing additional indexes.

Candidate indexes require execution-plan analysis and performance evidence.

Record any test-only index changes here.

## 10. Known Limitations

- Order cohort reporting is not a historical as-of-date financial statement.
- Simulated payments are not real payment settlements.
- Retail inventory value is not acquisition-cost valuation.
- Current inventory values do not represent historical inventory balances.
- Historical customer roles and account statuses are not reconstructed.
- Backend API authorization will be implemented and tested in Phase 4.2.3.

## 11. Conclusion

Pending local execution and verification.

No test is considered passed until its actual result has been recorded.

No remote push, merge, tag or release is authorized by this milestone.
