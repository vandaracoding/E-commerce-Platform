# PrismTech — Advanced Administrator Dashboard Requirements

## 1. Project Information

- Project: PrismTech E-Commerce Platform
- Development phase: Phase 4.2
- Milestone: Phase 4.2.1
- Target release: v4.0.0
- Status: Requirements definition

## 2. Objective

Provide administrators with a centralized, responsive and database-driven dashboard for monitoring business performance, order processing, customer growth and inventory availability.

## 3. Authorized Users

The dashboard is restricted to users with the Administrator role.

Seller, Customer and unauthenticated users must not access administrator dashboard APIs.

Backend authorization is the authoritative security boundary.

## 4. Functional Requirements

| ID     | Requirement                                           |
| ------ | ----------------------------------------------------- |
| FR-001 | Display financial performance KPIs                    |
| FR-002 | Display order processing KPIs                         |
| FR-003 | Display customer registration KPIs                    |
| FR-004 | Display current product and inventory KPIs            |
| FR-005 | Display order value trends                            |
| FR-006 | Display order status distribution                     |
| FR-007 | Support predefined and custom date ranges             |
| FR-008 | Display recent orders                                 |
| FR-009 | Display low-stock and out-of-stock alerts             |
| FR-010 | Provide manual dashboard refresh                      |
| FR-011 | Provide loading, empty and error states               |
| FR-012 | Support responsive desktop, tablet and mobile layouts |

## 5. Financial KPI Definitions

- Total order value: Sum of non-cancelled order totals for the selected period.
- Delivered order value: Sum of delivered order totals for the selected order cohort.
- Recorded paid amount: Applicable successfully recorded payments.
- Collected COD amount: Recorded cash-on-delivery payments for delivered orders.
- Outstanding order value: Non-cancelled order value less applicable recorded payments.
- Average order value: Non-cancelled order value divided by non-cancelled order count.

Order value must not be presented as collected revenue.

Exact payment calculations must follow the existing payment model and supported business rules.

## 6. Order KPI Definitions

- Total orders
- Non-cancelled orders
- Pending orders
- Processing orders
- Shipped orders, where supported
- Delivered orders
- Cancelled orders
- Delivery rate
- Cancellation rate

Order statuses must match the existing database constraints.

## 7. Customer KPI Definitions

- Total registered customers
- Active customer accounts
- New customers within the selected period
- Distinct purchasing customers
- Repeat purchasing customers

Customer metrics must exclude Administrator and Seller accounts unless explicitly defined otherwise.

## 8. Inventory KPI Definitions

Only active products are included in the current inventory overview.

- Healthy stock: Stock greater than MinimumStock.
- Low stock: Stock greater than zero and less than or equal to MinimumStock.
- Out of stock: Stock equal to zero.
- Total stock units: Sum of active product stock.
- Retail inventory value: Sum of active product stock multiplied by selling price.

Retail inventory value is not acquisition-cost valuation.

Inventory indicators represent current balances rather than historical snapshots.

## 9. Date Filters

Supported filters:

- Today
- Last 7 days
- Last 30 days
- Last 90 days
- This month
- This year
- Custom date range

The proposed default filter is Last 30 days.

Date ranges must use inclusive start and exclusive end boundaries.

The proposed business timezone is Asia/Phnom_Penh, subject to verification of the database timestamp convention.

## 10. Proposed API Endpoints

| Method | Endpoint                              |
| ------ | ------------------------------------- |
| GET    | /api/admin/dashboard/summary          |
| GET    | /api/admin/dashboard/order-trend      |
| GET    | /api/admin/dashboard/order-status     |
| GET    | /api/admin/dashboard/recent-orders    |
| GET    | /api/admin/dashboard/inventory-alerts |

These endpoints are proposed and will be implemented in Phase 4.2.3.

Existing order and inventory endpoints must remain compatible.

## 11. Nonfunctional Requirements

- Reuse existing React and Material UI architecture.
- Reuse shared authentication and API services.
- Use parameterized SQL queries.
- Validate all supplied date parameters.
- Prevent unauthorized data access.
- Avoid duplicated aggregation logic.
- Avoid exposing internal database errors.
- Support responsive layouts.
- Provide accessible chart labels and data summaries.
- Preserve existing commerce functionality.

## 12. Database Requirements

Use the existing SQL Server schema wherever possible.

No database schema changes are required for requirements definition.

Database tables, column names, constraints, indexes and timestamp conventions must be verified before implementing SQL analytics.

Additional indexes require execution-plan review.

## 13. Acceptance Criteria

- Dashboard KPI values reconcile with SQL Server results.
- Date filters produce the expected reporting period.
- Empty datasets return valid zero values or empty collections.
- Financial indicators distinguish order values and payments.
- Inventory classifications reconcile to total active products.
- Unauthorized requests return appropriate HTTP status codes.
- Dashboard remains usable across supported viewport sizes.
- Existing regression tests continue to pass.

## 14. Out of Scope

The following features are deferred to later Phase 4 milestones:

- Detailed sales analytics
- Customer segmentation
- Advanced inventory forecasting
- Seller performance analytics
- Promotion analytics
- Reporting exports
- Production deployment

## 15. Git Governance

All implementation and testing are performed locally.

Remote pushes, merges, tags and releases require explicit project-owner approval.
