USE E_commerce_Test;
GO

SET NOCOUNT ON;

PRINT 'TEST 004: Inventory Integrity';

-- Test 1: Negative product stock
SELECT
    Id,
    SKU,
    Name,
    Stock
FROM dbo.Products
WHERE Stock < 0
   OR Stock IS NULL;

-- Test 2: Invalid minimum stock
SELECT
    Id,
    SKU,
    Name,
    MinimumStock
FROM dbo.Products
WHERE MinimumStock < 0
   OR MinimumStock IS NULL;

-- Test 3: Incorrect inventory transaction calculation
SELECT
    Id,
    ProductId,
    TransactionType,
    StockBefore,
    QuantityChange,
    StockAfter,
    StockBefore + QuantityChange AS ExpectedStock
FROM dbo.InventoryTransactions
WHERE StockAfter <> StockBefore + QuantityChange;

-- Test 4: Negative inventory transaction balance
SELECT *
FROM dbo.InventoryTransactions
WHERE StockBefore < 0
   OR StockAfter < 0;

-- Test 5: Latest transaction balance
-- must match the current product stock
;WITH LatestTransaction AS (
    SELECT
        ProductId,
        StockAfter,
        ROW_NUMBER() OVER (
            PARTITION BY ProductId
            ORDER BY Id DESC
        ) AS RN
    FROM dbo.InventoryTransactions
)
SELECT
    p.Id AS ProductId,
    p.SKU,
    p.Name,
    p.Stock AS CurrentStock,
    lt.StockAfter AS TransactionStock,
    p.Stock - lt.StockAfter AS Difference
FROM dbo.Products p
INNER JOIN LatestTransaction lt
    ON p.Id = lt.ProductId
   AND lt.RN = 1
WHERE p.Stock <> lt.StockAfter;

-- Test 6: Inventory transaction continuity
;WITH TransactionHistory AS (
    SELECT
        Id,
        ProductId,
        StockBefore,
        StockAfter,
        LAG(StockAfter) OVER (
            PARTITION BY ProductId
            ORDER BY Id
        ) AS PreviousStockAfter
    FROM dbo.InventoryTransactions
)
SELECT *
FROM TransactionHistory
WHERE PreviousStockAfter IS NOT NULL
  AND StockBefore <> PreviousStockAfter;

-- Diagnostic: Products without inventory history
SELECT
    p.Id,
    p.SKU,
    p.Name,
    p.Stock
FROM dbo.Products p
WHERE p.Stock > 0
  AND NOT EXISTS (
      SELECT 1
      FROM dbo.InventoryTransactions it
      WHERE it.ProductId = p.Id
  );