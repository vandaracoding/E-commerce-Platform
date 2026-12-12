/*
    PrismTech E-Commerce Platform
    Phase 4.2.2 - Administrator Dashboard Summary
    File: 001_admin_dashboard_summary.sql
*/

USE [E_commerce_Test];
GO

SET NOCOUNT ON;

-- ==========================================
-- 1. Reporting parameters
-- ==========================================

DECLARE @Today DATE =
    CAST(DATEADD(HOUR, 7, SYSUTCDATETIME()) AS DATE);

DECLARE @StartDate DATE = DATEADD(DAY, -29, @Today);
DECLARE @EndDate DATE = @Today;
DECLARE @Currency CHAR(3) = 'USD';

IF @StartDate IS NULL
    OR @EndDate IS NULL
    OR @StartDate > @EndDate
    OR DATEDIFF(DAY, @StartDate, @EndDate) > 365
    OR @EndDate = '99991231'
    THROW 51002, 'Invalid dashboard date range.', 1;

DECLARE @StartUtc DATETIME2 =
    DATEADD(HOUR, -7, CAST(@StartDate AS DATETIME2));

DECLARE @EndUtc DATETIME2 =
    DATEADD(
        HOUR,
        -7,
        CAST(DATEADD(DAY, 1, @EndDate) AS DATETIME2)
    );

-- ==========================================
-- 2. Filtered orders
-- ==========================================

;WITH FilteredOrders AS (
    SELECT
        O.Id,
        O.UserId,
        O.Status,
        O.Currency,
        O.TotalAmount
    FROM dbo.Orders O
    WHERE O.CreatedAt >= @StartUtc
      AND O.CreatedAt < @EndUtc
      AND O.Currency = @Currency
),

-- ==========================================
-- 3. Aggregate payments by order
-- ==========================================

PaymentByOrder AS (
    SELECT
        P.OrderId,

        SUM(
            CASE
                WHEN P.Status = 'Paid'
                THEN P.Amount
                ELSE 0
            END
        ) AS PaidAmount,

        SUM(
            CASE
                WHEN P.Status = 'Paid'
                 AND PM.Code = 'COD'
                 AND O.Status = 'Delivered'
                THEN P.Amount
                ELSE 0
            END
        ) AS CollectedCODAmount,

        SUM(
            CASE
                WHEN P.Status = 'Paid'
                 AND PM.Code = 'SIMULATED'
                THEN P.Amount
                ELSE 0
            END
        ) AS SimulatedPaidAmount,

        SUM(
            CASE
                WHEN P.Status = 'Pending'
                THEN P.Amount
                ELSE 0
            END
        ) AS PendingPaymentAmount,

        SUM(
            CASE
                WHEN P.Status = 'Refunded'
                THEN P.Amount
                ELSE 0
            END
        ) AS RefundedAmount

    FROM dbo.Payments P

    INNER JOIN FilteredOrders O
        ON P.OrderId = O.Id
        AND P.Currency = O.Currency

    INNER JOIN dbo.PaymentMethods PM
        ON P.PaymentMethodId = PM.Id

    GROUP BY P.OrderId
),

-- ==========================================
-- 4. Combine order and payment values
-- ==========================================

OrderFacts AS (
    SELECT
        O.Id,
        O.UserId,
        O.Status,
        O.TotalAmount,

        COALESCE(P.PaidAmount, 0)
            AS PaidAmount,

        COALESCE(P.CollectedCODAmount, 0)
            AS CollectedCODAmount,

        COALESCE(P.SimulatedPaidAmount, 0)
            AS SimulatedPaidAmount,

        COALESCE(P.PendingPaymentAmount, 0)
            AS PendingPaymentAmount,

        COALESCE(P.RefundedAmount, 0)
            AS RefundedAmount

    FROM FilteredOrders O
    LEFT JOIN PaymentByOrder P
        ON O.Id = P.OrderId
),

-- ==========================================
-- 5. Financial and order KPIs
-- ==========================================

OrderSummary AS (
    SELECT
        COUNT_BIG(*) AS TotalOrders,

        COUNT_BIG(
            CASE WHEN Status <> 'Cancelled'
                 THEN 1 END
        ) AS NonCancelledOrders,

        COUNT_BIG(
            CASE WHEN Status = 'Pending'
                 THEN 1 END
        ) AS PendingOrders,

        COUNT_BIG(
            CASE WHEN Status = 'Confirmed'
                 THEN 1 END
        ) AS ConfirmedOrders,

        COUNT_BIG(
            CASE WHEN Status = 'Processing'
                 THEN 1 END
        ) AS ProcessingOrders,

        COUNT_BIG(
            CASE WHEN Status = 'Shipped'
                 THEN 1 END
        ) AS ShippedOrders,

        COUNT_BIG(
            CASE WHEN Status = 'Delivered'
                 THEN 1 END
        ) AS DeliveredOrders,

        COUNT_BIG(
            CASE WHEN Status = 'Cancelled'
                 THEN 1 END
        ) AS CancelledOrders,

        COALESCE(SUM(TotalAmount), 0)
            AS GrossOrderValue,

        COALESCE(SUM(
            CASE WHEN Status <> 'Cancelled'
                 THEN TotalAmount ELSE 0 END
        ), 0) AS TotalOrderValue,

        COALESCE(SUM(
            CASE WHEN Status = 'Delivered'
                 THEN TotalAmount ELSE 0 END
        ), 0) AS DeliveredOrderValue,

        COALESCE(SUM(
            CASE WHEN Status = 'Cancelled'
                 THEN TotalAmount ELSE 0 END
        ), 0) AS CancelledOrderValue,

        COALESCE(SUM(
            CASE WHEN Status <> 'Cancelled'
                 THEN PaidAmount ELSE 0 END
        ), 0) AS RecordedPaidAmount,

        COALESCE(SUM(CollectedCODAmount), 0)
            AS CollectedCODAmount,

        COALESCE(SUM(
            CASE WHEN Status <> 'Cancelled'
                 THEN SimulatedPaidAmount ELSE 0 END
        ), 0) AS SimulatedPaidAmount,

        COALESCE(SUM(
            CASE WHEN Status <> 'Cancelled'
                 THEN PendingPaymentAmount ELSE 0 END
        ), 0) AS PendingPaymentAmount,

        COALESCE(SUM(RefundedAmount), 0)
            AS RefundedAmount,

        COALESCE(SUM(
            CASE
                WHEN Status <> 'Cancelled'
                 AND TotalAmount > PaidAmount
                THEN TotalAmount - PaidAmount
                ELSE 0
            END
        ), 0) AS OutstandingOrderValue,

        COALESCE(SUM(
            CASE
                WHEN Status <> 'Cancelled'
                 AND PaidAmount > TotalAmount
                THEN PaidAmount - TotalAmount
                ELSE 0
            END
        ), 0) AS OverpaidAmount

    FROM OrderFacts
),

-- ==========================================
-- 6. Customer registration KPIs
-- ==========================================

CustomerSummary AS (
    SELECT
        COUNT_BIG(*) AS TotalCustomers,

        COUNT_BIG(
            CASE WHEN Active = 1
                 THEN 1 END
        ) AS ActiveCustomers,

        COUNT_BIG(
            CASE
                WHEN CreatedAt >= @StartUtc
                 AND CreatedAt < @EndUtc
                THEN 1
            END
        ) AS NewCustomers

    FROM dbo.Users
    WHERE Role = 'Customer'
),

-- ==========================================
-- 7. Purchasing customers
-- ==========================================

CustomerOrders AS (
    SELECT
        O.UserId,
        COUNT_BIG(*) AS OrderCount
    FROM FilteredOrders O
    INNER JOIN dbo.Users U
        ON O.UserId = U.Id
    WHERE O.Status <> 'Cancelled'
      AND U.Role = 'Customer'
    GROUP BY O.UserId
),

PurchasingSummary AS (
    SELECT
        COUNT_BIG(*) AS PurchasingCustomers,

        COUNT_BIG(
            CASE WHEN OrderCount >= 2
                 THEN 1 END
        ) AS RepeatCustomers

    FROM CustomerOrders
),

-- ==========================================
-- 8. Current inventory KPIs
-- ==========================================

InventorySummary AS (
    SELECT
        COUNT_BIG(*) AS ActiveProducts,

        COUNT_BIG(
            CASE WHEN Stock > 0
                 THEN 1 END
        ) AS InStockProducts,

        COUNT_BIG(
            CASE WHEN Stock > MinimumStock
                 THEN 1 END
        ) AS HealthyStockProducts,

        COUNT_BIG(
            CASE WHEN Stock > 0
                  AND Stock <= MinimumStock
                 THEN 1 END
        ) AS LowStockProducts,

        COUNT_BIG(
            CASE WHEN Stock = 0
                 THEN 1 END
        ) AS OutOfStockProducts,

        COALESCE(
            SUM(CAST(Stock AS BIGINT)), 0
        ) AS TotalStockUnits,

        COALESCE(SUM(
            CAST(Stock AS DECIMAL(10,0))
            * Price
        ), 0) AS RetailInventoryValue

    FROM dbo.Products
    WHERE Active = 1
)

-- ==========================================
-- 9. Final dashboard result
-- ==========================================

SELECT
    @StartDate AS StartDate,
    @EndDate AS EndDate,
    @Currency AS Currency,
    SYSUTCDATETIME() AS GeneratedAtUtc,

    O.*,

    CAST(
        O.TotalOrderValue
        / NULLIF(O.NonCancelledOrders, 0)
        AS DECIMAL(19,4)
    ) AS AverageOrderValue,

    CAST(
        100.0 * O.DeliveredOrders
        / NULLIF(O.TotalOrders, 0)
        AS DECIMAL(9,2)
    ) AS DeliveryRate,

    CAST(
        100.0 * O.CancelledOrders
        / NULLIF(O.TotalOrders, 0)
        AS DECIMAL(9,2)
    ) AS CancellationRate,

    CAST(
        100.0 * O.RecordedPaidAmount
        / NULLIF(O.TotalOrderValue, 0)
        AS DECIMAL(19,2)
    ) AS RecordedPaymentRate,

    C.*,
    PC.*,

    CAST(
        100.0 * PC.RepeatCustomers
        / NULLIF(PC.PurchasingCustomers, 0)
        AS DECIMAL(9,2)
    ) AS RepeatCustomerRate,

    I.*

FROM OrderSummary O
CROSS JOIN CustomerSummary C
CROSS JOIN PurchasingSummary PC
CROSS JOIN InventorySummary I;