// ==========================================
// 1. Administrator dashboard summary
// ==========================================

export const SUMMARY_SQL = `
;WITH FilteredOrders AS (
    SELECT
        Id,
        UserId,
        Status,
        Currency,
        TotalAmount
    FROM dbo.Orders
    WHERE CreatedAt >= CONVERT(DATETIME2, :startUtc, 126)
      AND CreatedAt < CONVERT(DATETIME2, :endUtc, 126)
      AND Currency = :currency
),

PaymentByOrder AS (
    SELECT
        P.OrderId,

        SUM(CASE
            WHEN P.Status = 'Paid'
            THEN P.Amount ELSE 0
        END) AS PaidAmount,

        SUM(CASE
            WHEN P.Status = 'Paid'
             AND PM.Code = 'COD'
             AND O.Status = 'Delivered'
            THEN P.Amount ELSE 0
        END) AS CollectedCODAmount,

        SUM(CASE
            WHEN P.Status = 'Paid'
             AND PM.Code = 'SIMULATED'
            THEN P.Amount ELSE 0
        END) AS SimulatedPaidAmount,

        SUM(CASE
            WHEN P.Status = 'Pending'
            THEN P.Amount ELSE 0
        END) AS PendingPaymentAmount,

        SUM(CASE
            WHEN P.Status = 'Refunded'
            THEN P.Amount ELSE 0
        END) AS RefundedAmount

    FROM dbo.Payments P

    INNER JOIN FilteredOrders O
        ON P.OrderId = O.Id
        AND P.Currency = O.Currency

    INNER JOIN dbo.PaymentMethods PM
        ON P.PaymentMethodId = PM.Id

    GROUP BY P.OrderId
),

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

OrderSummary AS (
    SELECT
        COUNT_BIG(*) AS TotalOrders,

        COUNT_BIG(CASE
            WHEN Status <> 'Cancelled'
            THEN 1 END
        ) AS NonCancelledOrders,

        COUNT_BIG(CASE
            WHEN Status = 'Pending'
            THEN 1 END
        ) AS PendingOrders,

        COUNT_BIG(CASE
            WHEN Status = 'Confirmed'
            THEN 1 END
        ) AS ConfirmedOrders,

        COUNT_BIG(CASE
            WHEN Status = 'Processing'
            THEN 1 END
        ) AS ProcessingOrders,

        COUNT_BIG(CASE
            WHEN Status = 'Shipped'
            THEN 1 END
        ) AS ShippedOrders,

        COUNT_BIG(CASE
            WHEN Status = 'Delivered'
            THEN 1 END
        ) AS DeliveredOrders,

        COUNT_BIG(CASE
            WHEN Status = 'Cancelled'
            THEN 1 END
        ) AS CancelledOrders,

        COUNT_BIG(CASE
            WHEN Status NOT IN (
                'Pending',
                'Confirmed',
                'Processing',
                'Shipped',
                'Delivered',
                'Cancelled'
            )
            THEN 1 END
        ) AS OtherOrders,

        COALESCE(SUM(TotalAmount), 0)
            AS GrossOrderValue,

        COALESCE(SUM(CASE
            WHEN Status <> 'Cancelled'
            THEN TotalAmount ELSE 0 END
        ), 0) AS TotalOrderValue,

        COALESCE(SUM(CASE
            WHEN Status = 'Delivered'
            THEN TotalAmount ELSE 0 END
        ), 0) AS DeliveredOrderValue,

        COALESCE(SUM(CASE
            WHEN Status = 'Cancelled'
            THEN TotalAmount ELSE 0 END
        ), 0) AS CancelledOrderValue,

        COALESCE(SUM(CASE
            WHEN Status <> 'Cancelled'
            THEN PaidAmount ELSE 0 END
        ), 0) AS RecordedPaidAmount,

        COALESCE(SUM(CollectedCODAmount), 0)
            AS CollectedCODAmount,

        COALESCE(SUM(CASE
            WHEN Status <> 'Cancelled'
            THEN SimulatedPaidAmount ELSE 0 END
        ), 0) AS SimulatedPaidAmount,

        COALESCE(SUM(CASE
            WHEN Status <> 'Cancelled'
            THEN PendingPaymentAmount ELSE 0 END
        ), 0) AS PendingPaymentAmount,

        COALESCE(SUM(RefundedAmount), 0)
            AS RefundedAmount,

        COALESCE(SUM(CASE
            WHEN Status <> 'Cancelled'
             AND TotalAmount > PaidAmount
            THEN
                CAST(TotalAmount AS DECIMAL(28,4))
                - CAST(PaidAmount AS DECIMAL(28,4))
            ELSE 0 END
        ), 0) AS OutstandingOrderValue,

        COALESCE(SUM(CASE
            WHEN Status <> 'Cancelled'
             AND PaidAmount > TotalAmount
            THEN
                CAST(PaidAmount AS DECIMAL(28,4))
                - CAST(TotalAmount AS DECIMAL(28,4))
            ELSE 0 END
        ), 0) AS OverpaidAmount

    FROM OrderFacts
),

CustomerSummary AS (
    SELECT
        COUNT_BIG(*) AS TotalCustomers,

        COUNT_BIG(CASE
            WHEN Active = 1
            THEN 1 END
        ) AS ActiveCustomers,

        COUNT_BIG(CASE
            WHEN CreatedAt >=
                CONVERT(DATETIME2, :startUtc, 126)
             AND CreatedAt <
                CONVERT(DATETIME2, :endUtc, 126)
            THEN 1 END
        ) AS NewCustomers

    FROM dbo.Users
    WHERE Role = 'Customer'
),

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

        COUNT_BIG(CASE
            WHEN OrderCount >= 2
            THEN 1 END
        ) AS RepeatCustomers

    FROM CustomerOrders
),

InventorySummary AS (
    SELECT
        COUNT_BIG(*) AS ActiveProducts,

        COUNT_BIG(CASE
            WHEN Stock > 0
            THEN 1 END
        ) AS InStockProducts,

        COUNT_BIG(CASE
            WHEN Stock > MinimumStock
            THEN 1 END
        ) AS HealthyStockProducts,

        COUNT_BIG(CASE
            WHEN Stock > 0
             AND Stock <= MinimumStock
            THEN 1 END
        ) AS LowStockProducts,

        COUNT_BIG(CASE
            WHEN Stock = 0
            THEN 1 END
        ) AS OutOfStockProducts,

        COALESCE(
            SUM(CAST(Stock AS BIGINT)), 0
        ) AS TotalStockUnits,

        COALESCE(SUM(
            CAST(Stock AS DECIMAL(10,0)) * Price
        ), 0) AS RetailInventoryValue

    FROM dbo.Products
    WHERE Active = 1
)

SELECT
    O.*,

    CAST(
        CAST(O.TotalOrderValue AS DECIMAL(28,4))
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
        100.0 * CAST(O.RecordedPaidAmount AS DECIMAL(28,4))
        / NULLIF(
            CAST(O.TotalOrderValue AS DECIMAL(28,4)), 0
        )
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
`;

// ==========================================
// 2. Daily and monthly order trends
// ==========================================

export const ORDER_TREND_SQL = `
;WITH Calendar AS (
    SELECT CONVERT(DATE, :startDate, 23)
        AS BusinessDate

    UNION ALL

    SELECT DATEADD(DAY, 1, BusinessDate)
    FROM Calendar
    WHERE BusinessDate <
        CONVERT(DATE, :endDate, 23)
),

DailyOrders AS (
    SELECT
        CAST(
            DATEADD(HOUR, 7, CreatedAt) AS DATE
        ) AS BusinessDate,

        COUNT_BIG(*) AS TotalOrders,

        COUNT_BIG(CASE
            WHEN Status <> 'Cancelled'
            THEN 1 END
        ) AS NonCancelledOrders,

        COUNT_BIG(CASE
            WHEN Status = 'Delivered'
            THEN 1 END
        ) AS DeliveredOrders,

        COUNT_BIG(CASE
            WHEN Status = 'Cancelled'
            THEN 1 END
        ) AS CancelledOrders,

        SUM(CASE
            WHEN Status <> 'Cancelled'
            THEN TotalAmount ELSE 0 END
        ) AS TotalOrderValue,

        SUM(CASE
            WHEN Status = 'Delivered'
            THEN TotalAmount ELSE 0 END
        ) AS DeliveredOrderValue

    FROM dbo.Orders

    WHERE CreatedAt >=
        CONVERT(DATETIME2, :startUtc, 126)

      AND CreatedAt <
        CONVERT(DATETIME2, :endUtc, 126)

      AND Currency = :currency

    GROUP BY
        CAST(DATEADD(HOUR, 7, CreatedAt) AS DATE)
),

TrendData AS (
    SELECT
        CASE
            WHEN :granularity = 'MONTH'
            THEN DATEFROMPARTS(
                YEAR(C.BusinessDate),
                MONTH(C.BusinessDate),
                1
            )
            ELSE C.BusinessDate
        END AS PeriodDate,

        COALESCE(D.TotalOrders, 0)
            AS TotalOrders,

        COALESCE(D.NonCancelledOrders, 0)
            AS NonCancelledOrders,

        COALESCE(D.DeliveredOrders, 0)
            AS DeliveredOrders,

        COALESCE(D.CancelledOrders, 0)
            AS CancelledOrders,

        COALESCE(D.TotalOrderValue, 0)
            AS TotalOrderValue,

        COALESCE(D.DeliveredOrderValue, 0)
            AS DeliveredOrderValue

    FROM Calendar C

    LEFT JOIN DailyOrders D
        ON C.BusinessDate = D.BusinessDate
)

SELECT
    CONVERT(CHAR(10), PeriodDate, 23)
        AS PeriodDate,

    SUM(TotalOrders) AS TotalOrders,
    SUM(NonCancelledOrders) AS NonCancelledOrders,
    SUM(DeliveredOrders) AS DeliveredOrders,
    SUM(CancelledOrders) AS CancelledOrders,
    SUM(TotalOrderValue) AS TotalOrderValue,
    SUM(DeliveredOrderValue) AS DeliveredOrderValue

FROM TrendData

GROUP BY PeriodDate
ORDER BY PeriodDate

OPTION (MAXRECURSION 366);
`;

// ==========================================
// 3. Order status distribution
// ==========================================

export const ORDER_STATUS_SQL = `
;WITH StatusList AS (
    SELECT V.Status, V.SortOrder

    FROM (
        VALUES
            ('Pending', 1),
            ('Confirmed', 2),
            ('Processing', 3),
            ('Shipped', 4),
            ('Delivered', 5),
            ('Cancelled', 6),
            ('Other', 7)
    ) V(Status, SortOrder)
),

StatusCounts AS (
    SELECT
        CASE
            WHEN Status IN (
                'Pending',
                'Confirmed',
                'Processing',
                'Shipped',
                'Delivered',
                'Cancelled'
            )
            THEN Status
            ELSE 'Other'
        END AS Status,

        COUNT_BIG(*) AS OrderCount,
        SUM(TotalAmount) AS OrderValue

    FROM dbo.Orders

    WHERE CreatedAt >=
        CONVERT(DATETIME2, :startUtc, 126)

      AND CreatedAt <
        CONVERT(DATETIME2, :endUtc, 126)

      AND Currency = :currency

    GROUP BY
        CASE
            WHEN Status IN (
                'Pending',
                'Confirmed',
                'Processing',
                'Shipped',
                'Delivered',
                'Cancelled'
            )
            THEN Status
            ELSE 'Other'
        END
),

Result AS (
    SELECT
        S.Status,
        S.SortOrder,
        COALESCE(C.OrderCount, 0) AS OrderCount,
        COALESCE(C.OrderValue, 0) AS OrderValue

    FROM StatusList S

    LEFT JOIN StatusCounts C
        ON S.Status = C.Status
)

SELECT
    Status,
    OrderCount,
    OrderValue,

    COALESCE(
        CAST(
            100.0 * OrderCount
            / NULLIF(SUM(OrderCount) OVER (), 0)
            AS DECIMAL(9,2)
        ), 0
    ) AS Percentage

FROM Result

ORDER BY SortOrder;
`;

// ==========================================
// 4. Recent orders
// ==========================================

export const RECENT_ORDERS_SQL = `
;WITH RecentOrders AS (
    SELECT TOP (:limit)
        O.Id,
        O.OrderNumber,
        O.UserId,
        O.TotalAmount,
        O.Currency,
        O.Status,
        O.CreatedAt

    FROM dbo.Orders O

    WHERE O.CreatedAt >=
        CONVERT(DATETIME2, :startUtc, 126)

      AND O.CreatedAt <
        CONVERT(DATETIME2, :endUtc, 126)

      AND O.Currency = :currency

    ORDER BY
        O.CreatedAt DESC,
        O.Id DESC
)

SELECT
    O.Id AS OrderId,
    O.OrderNumber,
    U.Name AS CustomerName,
    O.TotalAmount,
    O.Currency,
    O.Status AS OrderStatus,

    COALESCE(
        P.PaymentStatus,
        'Not recorded'
    ) AS LatestPaymentStatus,

    P.PaymentMethod,

    COALESCE(PA.PaidAmount, 0)
        AS RecordedPaidAmount,

    CONVERT(VARCHAR(27), O.CreatedAt, 126) + 'Z'
        AS CreatedAtUtc,

    CONVERT(
        VARCHAR(27),
        DATEADD(HOUR, 7, O.CreatedAt),
        126
    ) + '+07:00' AS CreatedAtLocal

FROM RecentOrders O

INNER JOIN dbo.Users U
    ON O.UserId = U.Id

OUTER APPLY (
    SELECT TOP (1)
        P.Status AS PaymentStatus,
        PM.Name AS PaymentMethod

    FROM dbo.Payments P

    INNER JOIN dbo.PaymentMethods PM
        ON P.PaymentMethodId = PM.Id

    WHERE P.OrderId = O.Id
      AND P.Currency = O.Currency

    ORDER BY P.Id DESC
) P

OUTER APPLY (
    SELECT
        SUM(CASE
            WHEN P.Status = 'Paid'
            THEN P.Amount ELSE 0 END
        ) AS PaidAmount

    FROM dbo.Payments P

    WHERE P.OrderId = O.Id
      AND P.Currency = O.Currency
) PA

ORDER BY
    O.CreatedAt DESC,
    O.Id DESC;
`;

// ==========================================
// 5. Current inventory alerts
// ==========================================

export const INVENTORY_ALERTS_SQL = `
SELECT TOP (:limit)
    P.Id AS ProductId,
    P.SKU,
    P.Name AS ProductName,
    C.Name AS CategoryName,
    P.Price,
    P.Stock,
    P.MinimumStock,

    CASE
        WHEN P.Stock < P.MinimumStock
        THEN P.MinimumStock - P.Stock
        ELSE 0
    END AS UnitsBelowMinimum,

    CASE
        WHEN P.Stock = 0
        THEN 'Out of stock'

        WHEN P.Stock <= P.MinimumStock
        THEN 'Low stock'

        ELSE 'Healthy stock'
    END AS StockStatus,

    CASE
        WHEN P.Stock = 0
        THEN 'Critical'
        ELSE 'Warning'
    END AS AlertPriority

FROM dbo.Products P

INNER JOIN dbo.Categories C
    ON P.CategoryId = C.Id

WHERE P.Active = 1
  AND P.Stock <= P.MinimumStock

ORDER BY
    CASE WHEN P.Stock = 0 THEN 0 ELSE 1 END,
    P.Stock ASC,
    P.Id ASC;
`;
