/*
    Phase 4.2.2 - Dashboard Reconciliation Tests
    File: 006_admin_dashboard_reconciliation.sql
*/

USE [E_commerce_Test];
GO

SET NOCOUNT ON;

IF DB_NAME() <> 'E_commerce_Test'
    THROW 51000, 'Incorrect test database.', 1;

DECLARE @Today DATE =
    CAST(DATEADD(HOUR, 7, SYSUTCDATETIME()) AS DATE);

DECLARE @StartDate DATE = DATEADD(DAY, -29, @Today);
DECLARE @EndDate DATE = @Today;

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

DECLARE @Results TABLE (
    TestId VARCHAR(20),
    TestName NVARCHAR(200),
    FailedRecords BIGINT,
    TestStatus VARCHAR(10)
);

-- ==========================================
-- TEST 01: Invalid order statuses
-- ==========================================

INSERT INTO @Results
SELECT
    'DASH-SQL-01',
    'Invalid order statuses',
    COUNT_BIG(*),
    CASE WHEN COUNT_BIG(*) = 0
         THEN 'PASS' ELSE 'FAIL' END

FROM dbo.Orders

WHERE Status NOT IN (
    'Pending',
    'Confirmed',
    'Processing',
    'Shipped',
    'Delivered',
    'Cancelled'
);

-- ==========================================
-- TEST 02: Invalid inventory values
-- ==========================================

INSERT INTO @Results
SELECT
    'DASH-SQL-02',
    'Invalid inventory values',
    COUNT_BIG(*),
    CASE WHEN COUNT_BIG(*) = 0
         THEN 'PASS' ELSE 'FAIL' END

FROM dbo.Products

WHERE Stock < 0
   OR MinimumStock < 0
   OR Price < 0
   OR Stock IS NULL
   OR MinimumStock IS NULL
   OR Price IS NULL;

-- ==========================================
-- TEST 03: Orphaned payments
-- ==========================================

INSERT INTO @Results
SELECT
    'DASH-SQL-03',
    'Payments without valid orders',
    COUNT_BIG(*),
    CASE WHEN COUNT_BIG(*) = 0
         THEN 'PASS' ELSE 'FAIL' END

FROM dbo.Payments P
LEFT JOIN dbo.Orders O
    ON P.OrderId = O.Id

WHERE O.Id IS NULL;

-- ==========================================
-- TEST 04: Payment currency mismatch
-- ==========================================

INSERT INTO @Results
SELECT
    'DASH-SQL-04',
    'Payment and order currency mismatch',
    COUNT_BIG(*),
    CASE WHEN COUNT_BIG(*) = 0
         THEN 'PASS' ELSE 'FAIL' END

FROM dbo.Payments P
INNER JOIN dbo.Orders O
    ON P.OrderId = O.Id

WHERE P.Currency <> O.Currency;

-- ==========================================
-- TEST 05: Paid COD before delivery
-- ==========================================

INSERT INTO @Results
SELECT
    'DASH-SQL-05',
    'Paid COD without delivered order',
    COUNT_BIG(*),
    CASE WHEN COUNT_BIG(*) = 0
         THEN 'PASS' ELSE 'FAIL' END

FROM dbo.Payments P

INNER JOIN dbo.Orders O
    ON P.OrderId = O.Id

INNER JOIN dbo.PaymentMethods PM
    ON P.PaymentMethodId = PM.Id

WHERE P.Status = 'Paid'
  AND PM.Code = 'COD'
  AND O.Status <> 'Delivered';

-- ==========================================
-- TEST 06: Cancelled orders with paid payments
-- ==========================================

INSERT INTO @Results
SELECT
    'DASH-SQL-06',
    'Cancelled orders with paid payments',
    COUNT_BIG(*),
    CASE WHEN COUNT_BIG(*) = 0
         THEN 'PASS' ELSE 'FAIL' END

FROM dbo.Payments P
INNER JOIN dbo.Orders O
    ON P.OrderId = O.Id

WHERE O.Status = 'Cancelled'
  AND P.Status = 'Paid';

-- ==========================================
-- TEST 07: Orders without items
-- ==========================================

INSERT INTO @Results
SELECT
    'DASH-SQL-07',
    'Orders without order items',
    COUNT_BIG(*),
    CASE WHEN COUNT_BIG(*) = 0
         THEN 'PASS' ELSE 'FAIL' END

FROM dbo.Orders O

WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.OrderItems I
    WHERE I.OrderId = O.Id
);

-- ==========================================
-- TEST 08: Order subtotal reconciliation
-- ==========================================

INSERT INTO @Results
SELECT
    'DASH-SQL-08',
    'Order subtotal differs from item totals',
    COUNT_BIG(*),
    CASE WHEN COUNT_BIG(*) = 0
         THEN 'PASS' ELSE 'FAIL' END

FROM dbo.Orders O

INNER JOIN (
    SELECT
        OrderId,
        SUM(UnitPrice * Quantity) AS ItemTotal
    FROM dbo.OrderItems
    GROUP BY OrderId
) I
    ON O.Id = I.OrderId

WHERE ABS(O.Subtotal - I.ItemTotal) > 0.0001;

-- ==========================================
-- TEST 09: Overpaid orders
-- ==========================================

INSERT INTO @Results
SELECT
    'DASH-SQL-09',
    'Non-cancelled orders with excess payments',
    COUNT_BIG(*),
    CASE WHEN COUNT_BIG(*) = 0
         THEN 'PASS' ELSE 'FAIL' END

FROM dbo.Orders O

INNER JOIN (
    SELECT
        OrderId,
        Currency,
        SUM(Amount) AS PaidAmount

    FROM dbo.Payments

    WHERE Status = 'Paid'

    GROUP BY OrderId, Currency
) P
    ON O.Id = P.OrderId
    AND O.Currency = P.Currency

WHERE O.Status <> 'Cancelled'
  AND P.PaidAmount > O.TotalAmount;

-- ==========================================
-- TEST 10: Invalid order user references
-- ==========================================

INSERT INTO @Results
SELECT
    'DASH-SQL-10',
    'Orders without valid users',
    COUNT_BIG(*),
    CASE WHEN COUNT_BIG(*) = 0
         THEN 'PASS' ELSE 'FAIL' END

FROM dbo.Orders O
LEFT JOIN dbo.Users U
    ON O.UserId = U.Id

WHERE U.Id IS NULL;

-- ==========================================
-- TEST 11: Inventory classification
-- ==========================================

DECLARE @ActiveProducts BIGINT;
DECLARE @HealthyProducts BIGINT;
DECLARE @LowStockProducts BIGINT;
DECLARE @OutOfStockProducts BIGINT;

SELECT
    @ActiveProducts = COUNT_BIG(*),

    @HealthyProducts = COUNT_BIG(
        CASE WHEN Stock > MinimumStock
             THEN 1 END
    ),

    @LowStockProducts = COUNT_BIG(
        CASE WHEN Stock > 0
              AND Stock <= MinimumStock
             THEN 1 END
    ),

    @OutOfStockProducts = COUNT_BIG(
        CASE WHEN Stock = 0
             THEN 1 END
    )

FROM dbo.Products
WHERE Active = 1;

INSERT INTO @Results
SELECT
    'DASH-SQL-11',
    'Inventory classification reconciliation',

    ABS(
        @ActiveProducts
        - @HealthyProducts
        - @LowStockProducts
        - @OutOfStockProducts
    ),

    CASE
        WHEN @ActiveProducts =
            @HealthyProducts
            + @LowStockProducts
            + @OutOfStockProducts
        THEN 'PASS'
        ELSE 'FAIL'
    END;

-- ==========================================
-- TEST 12: Financial reconciliation
-- ==========================================

DECLARE @GrossValue DECIMAL(38,4);
DECLARE @NetValue DECIMAL(38,4);
DECLARE @CancelledValue DECIMAL(38,4);

SELECT
    @GrossValue = COALESCE(SUM(TotalAmount), 0),

    @NetValue = COALESCE(SUM(
        CASE WHEN Status <> 'Cancelled'
             THEN TotalAmount ELSE 0 END
    ), 0),

    @CancelledValue = COALESCE(SUM(
        CASE WHEN Status = 'Cancelled'
             THEN TotalAmount ELSE 0 END
    ), 0)

FROM dbo.Orders

WHERE CreatedAt >= @StartUtc
  AND CreatedAt < @EndUtc
  AND Currency = 'USD';

INSERT INTO @Results
SELECT
    'DASH-SQL-12',
    'Gross order value reconciliation',

    CASE WHEN @GrossValue - @CancelledValue = @NetValue
         THEN 0 ELSE 1 END,

    CASE WHEN @GrossValue - @CancelledValue = @NetValue
         THEN 'PASS' ELSE 'FAIL' END;

-- ==========================================
-- TEST 13: Date boundary behavior
-- ==========================================

DECLARE @BoundaryTests TABLE (
    CreatedAt DATETIME2(7),
    ExpectedIncluded BIT
);

INSERT INTO @BoundaryTests
VALUES
    (DATEADD(NANOSECOND, -100, @StartUtc), 0),
    (@StartUtc, 1),
    (DATEADD(NANOSECOND, -100, @EndUtc), 1),
    (@EndUtc, 0);

INSERT INTO @Results
SELECT
    'DASH-SQL-13',
    'Inclusive start and exclusive end boundaries',
    COUNT_BIG(*),
    CASE WHEN COUNT_BIG(*) = 0
         THEN 'PASS' ELSE 'FAIL' END

FROM @BoundaryTests

WHERE ExpectedIncluded <>
    CASE
        WHEN CreatedAt >= @StartUtc
         AND CreatedAt < @EndUtc
        THEN 1
        ELSE 0
    END;

-- ==========================================
-- TEST 14: Payment status validation
-- ==========================================

INSERT INTO @Results
SELECT
    'DASH-SQL-14',
    'Unexpected payment statuses',
    COUNT_BIG(*),
    CASE WHEN COUNT_BIG(*) = 0
         THEN 'PASS' ELSE 'FAIL' END

FROM dbo.Payments

WHERE Status NOT IN (
    'Pending',
    'Paid',
    'Failed',
    'Cancelled',
    'Refunded'
);

-- ==========================================
-- FINAL TEST RESULTS
-- ==========================================

SELECT *
FROM @Results
ORDER BY TestId;

SELECT
    COUNT(*) AS TotalTests,

    COUNT(
        CASE WHEN TestStatus = 'PASS'
             THEN 1 END
    ) AS PassedTests,

    COUNT(
        CASE WHEN TestStatus = 'FAIL'
             THEN 1 END
    ) AS FailedTests

FROM @Results;

IF EXISTS (
    SELECT 1
    FROM @Results
    WHERE TestStatus = 'FAIL'
)
    THROW 51010, 'Dashboard reconciliation failed.', 1;

PRINT 'All dashboard reconciliation checks passed.';