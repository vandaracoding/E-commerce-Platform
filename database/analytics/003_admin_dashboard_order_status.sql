/*
    Phase 4.2.2 - Order Status Distribution
    File: 003_admin_dashboard_order_status.sql
*/

USE [E_commerce_Test];
GO

SET NOCOUNT ON;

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

;WITH StatusList AS (
    SELECT
        V.Status,
        V.SortOrder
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

    WHERE CreatedAt >= @StartUtc
      AND CreatedAt < @EndUtc
      AND Currency = @Currency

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