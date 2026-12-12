/*
    Phase 4.2.2 - Recent Orders
    File: 005_admin_dashboard_recent_orders.sql
*/

USE [E_commerce_Test];
GO

SET NOCOUNT ON;

DECLARE @Today DATE =
    CAST(DATEADD(HOUR, 7, SYSUTCDATETIME()) AS DATE);

DECLARE @StartDate DATE = DATEADD(DAY, -29, @Today);
DECLARE @EndDate DATE = @Today;
DECLARE @Currency CHAR(3) = 'USD';
DECLARE @Limit INT = 10;

IF @StartDate IS NULL
    OR @EndDate IS NULL
    OR @StartDate > @EndDate
    OR DATEDIFF(DAY, @StartDate, @EndDate) > 365
    OR @EndDate = '99991231'
    THROW 51002, 'Invalid dashboard date range.', 1;

IF @Limit IS NULL OR @Limit NOT BETWEEN 1 AND 100
    THROW 51004, 'Invalid recent orders limit.', 1;

DECLARE @StartUtc DATETIME2 =
    DATEADD(HOUR, -7, CAST(@StartDate AS DATETIME2));

DECLARE @EndUtc DATETIME2 =
    DATEADD(
        HOUR,
        -7,
        CAST(DATEADD(DAY, 1, @EndDate) AS DATETIME2)
    );

;WITH RecentOrders AS (
    SELECT TOP (@Limit)
        O.Id,
        O.OrderNumber,
        O.UserId,
        O.TotalAmount,
        O.Currency,
        O.Status,
        O.CreatedAt

    FROM dbo.Orders O

    WHERE O.CreatedAt >= @StartUtc
      AND O.CreatedAt < @EndUtc
      AND O.Currency = @Currency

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

    O.CreatedAt AS CreatedAtUtc,

    DATEADD(HOUR, 7, O.CreatedAt)
        AS CreatedAtLocal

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
        SUM(
            CASE WHEN P.Status = 'Paid'
                 THEN P.Amount ELSE 0 END
        ) AS PaidAmount

    FROM dbo.Payments P

    WHERE P.OrderId = O.Id
      AND P.Currency = O.Currency
) PA

ORDER BY
    O.CreatedAt DESC,
    O.Id DESC;