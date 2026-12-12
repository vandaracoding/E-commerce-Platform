/*
    Phase 4.2.2 - Order Trend Analytics
    File: 002_admin_dashboard_order_trend.sql
*/

USE [E_commerce_Test];
GO

SET NOCOUNT ON;

DECLARE @Today DATE =
    CAST(DATEADD(HOUR, 7, SYSUTCDATETIME()) AS DATE);

DECLARE @StartDate DATE = DATEADD(DAY, -29, @Today);
DECLARE @EndDate DATE = @Today;

-- DAY or MONTH
DECLARE @Granularity VARCHAR(10) = 'DAY';
DECLARE @Currency CHAR(3) = 'USD';

IF @StartDate IS NULL
    OR @EndDate IS NULL
    OR @StartDate > @EndDate
    OR DATEDIFF(DAY, @StartDate, @EndDate) > 365
    OR @EndDate = '99991231'
    THROW 51002, 'Invalid dashboard date range.', 1;

IF @Granularity IS NULL
    OR @Granularity NOT IN ('DAY', 'MONTH')
    THROW 51003, 'Invalid trend granularity.', 1;

DECLARE @StartUtc DATETIME2 =
    DATEADD(HOUR, -7, CAST(@StartDate AS DATETIME2));

DECLARE @EndUtc DATETIME2 =
    DATEADD(
        HOUR,
        -7,
        CAST(DATEADD(DAY, 1, @EndDate) AS DATETIME2)
    );

-- Generate every calendar date

;WITH Calendar AS (
    SELECT @StartDate AS BusinessDate

    UNION ALL

    SELECT DATEADD(DAY, 1, BusinessDate)
    FROM Calendar
    WHERE BusinessDate < @EndDate
),

-- Aggregate orders by Cambodia business date

DailyOrders AS (
    SELECT
        CAST(
            DATEADD(HOUR, 7, CreatedAt) AS DATE
        ) AS BusinessDate,

        COUNT_BIG(*) AS TotalOrders,

        COUNT_BIG(
            CASE WHEN Status <> 'Cancelled'
                 THEN 1 END
        ) AS NonCancelledOrders,

        COUNT_BIG(
            CASE WHEN Status = 'Delivered'
                 THEN 1 END
        ) AS DeliveredOrders,

        COUNT_BIG(
            CASE WHEN Status = 'Cancelled'
                 THEN 1 END
        ) AS CancelledOrders,

        SUM(
            CASE WHEN Status <> 'Cancelled'
                 THEN TotalAmount ELSE 0 END
        ) AS TotalOrderValue,

        SUM(
            CASE WHEN Status = 'Delivered'
                 THEN TotalAmount ELSE 0 END
        ) AS DeliveredOrderValue

    FROM dbo.Orders

    WHERE CreatedAt >= @StartUtc
      AND CreatedAt < @EndUtc
      AND Currency = @Currency

    GROUP BY
        CAST(DATEADD(HOUR, 7, CreatedAt) AS DATE)
),

-- Fill dates without orders

TrendData AS (
    SELECT
        CASE
            WHEN @Granularity = 'MONTH'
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
    PeriodDate,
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