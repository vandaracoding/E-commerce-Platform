# PrismTech — Simplified Sales Analytics

## 1. Project Information

- Project: PrismTech E-commerce Platform
- Milestone: Phase 4.3.2
- Development branch: develop
- Target version: v4.0.0
- Delivery: Final academic graduation project

## 2. Objective

Provide essential sales analytics through the existing administrator dashboard without introducing duplicated services, APIs or database structures.

## 3. Implementation Approach

The simplified sales analytics module reuses the administrator dashboard architecture developed in Phase 4.2.

The existing React components, Recharts visualizations, API services, dashboard hooks and SQL Server queries are retained.

## 4. Retained Functional Scope

- Total order value
- Delivered order value
- Recorded paid amount
- Pending payment amount
- Financial performance trends
- Order volume trends
- Order status distribution
- Order completion rate
- Product performance, where supported
- Category performance, where supported
- Reporting date filters
- Daily and monthly aggregation, where supported

## 5. Business Rules

Order value and collected payments are treated as separate financial metrics.

Historical transaction prices are used for product analytics where available.

Missing or unsupported metrics must not be represented as verified zero values.

Financial and operational results must be reconciled with the existing SQL Server data.

## 6. Deferred Enhancements

The following features are deferred to future development because of the academic submission deadline:

- Quarterly and yearly sales analytics
- Advanced period comparison
- Gross profit and profit margin analysis
- Detailed seller performance analytics
- Advanced customer purchasing behavior
- Sales forecasting
- Advanced report export

## 7. Technical Architecture

SQL Server → Express API → React dashboard hook → Dashboard components → Recharts visualization.

## 8. Verification

Record actual results for:

- Administrator authentication
- Dashboard API connectivity
- Financial KPI accuracy
- Sales chart rendering
- Reporting date filters
- Daily and monthly aggregation
- Frontend regression tests
- Production build

## 9. Conclusion

The simplified sales analytics scope prioritizes a stable and demonstrable academic application. Existing functionality is preserved, while optional advanced features are documented as future enhancements.

## 10. Version Control

Development remains on the develop branch.

Remote submission and release require project owner approval.
