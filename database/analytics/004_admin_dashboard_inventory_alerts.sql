/*
    Phase 4.2.2 - Inventory Alerts
    File: 004_admin_dashboard_inventory_alerts.sql
*/

USE [E_commerce_Test];
GO

SET NOCOUNT ON;

DECLARE @Limit INT = 10;

IF @Limit IS NULL OR @Limit NOT BETWEEN 1 AND 100
    THROW 51004, 'Invalid inventory alert limit.', 1;

SELECT TOP (@Limit)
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
        WHEN P.Stock = 0 THEN 'Critical'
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