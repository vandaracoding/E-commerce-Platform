USE E_commerce_Test;
GO

SET NOCOUNT ON;

DECLARE @Results TABLE (
    TestId INT IDENTITY(1,1),
    TestName NVARCHAR(200),
    FailedRecords BIGINT
);

-- Test 1
INSERT INTO @Results
SELECT
    'Negative product stock',
    COUNT_BIG(*)
FROM dbo.Products
WHERE Stock < 0 OR Stock IS NULL;

-- Test 2
INSERT INTO @Results
SELECT
    'Invalid minimum stock',
    COUNT_BIG(*)
FROM dbo.Products
WHERE MinimumStock < 0 OR MinimumStock IS NULL;

-- Test 3
INSERT INTO @Results
SELECT
    'Invalid cart quantity',
    COUNT_BIG(*)
FROM dbo.CartItems
WHERE Quantity <= 0 OR Quantity IS NULL;

-- Test 4
INSERT INTO @Results
SELECT
    'Duplicate cart items',
    COUNT_BIG(*)
FROM (
    SELECT CartId, ProductId
    FROM dbo.CartItems
    GROUP BY CartId, ProductId
    HAVING COUNT(*) > 1
) d;

-- Test 5
INSERT INTO @Results
SELECT
    'Duplicate wishlist items',
    COUNT_BIG(*)
FROM (
    SELECT WishlistId, ProductId
    FROM dbo.WishlistItems
    GROUP BY WishlistId, ProductId
    HAVING COUNT(*) > 1
) d;

-- Test 6
INSERT INTO @Results
SELECT
    'Invalid order total',
    COUNT_BIG(*)
FROM dbo.Orders
WHERE ABS(
    TotalAmount - (Subtotal + ShippingFee)
) > 0.0001;

-- Test 7
INSERT INTO @Results
SELECT
    'Invalid inventory calculation',
    COUNT_BIG(*)
FROM dbo.InventoryTransactions
WHERE StockAfter <> StockBefore + QuantityChange;

-- Test 8
INSERT INTO @Results
SELECT
    'Orders without items',
    COUNT_BIG(*)
FROM dbo.Orders o
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.OrderItems oi
    WHERE oi.OrderId = o.Id
);

-- Detailed test results
SELECT
    TestId,
    TestName,
    FailedRecords,
    CASE
        WHEN FailedRecords = 0 THEN 'PASS'
        ELSE 'FAIL'
    END AS TestResult
FROM @Results
ORDER BY TestId;

-- Overall summary
SELECT
    COUNT(*) AS TotalTests,
    SUM(CASE WHEN FailedRecords = 0 THEN 1 ELSE 0 END)
        AS PassedTests,
    SUM(CASE WHEN FailedRecords > 0 THEN 1 ELSE 0 END)
        AS FailedTests,
    CAST(
        100.0 *
        SUM(CASE WHEN FailedRecords = 0 THEN 1 ELSE 0 END)
        / NULLIF(COUNT(*), 0)
        AS DECIMAL(5,2)
    ) AS PassRate
FROM @Results;

-- Return an error when any test fails
IF EXISTS (
    SELECT 1
    FROM @Results
    WHERE FailedRecords > 0
)
BEGIN
    THROW 51000, 'Database integrity tests failed.', 1;
END;

PRINT 'All summary database integrity tests passed.';