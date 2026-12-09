USE E_commerce_Test;
GO

SET NOCOUNT ON;

PRINT 'TEST 003: Order and Payment Integrity';

-- Test 1: Invalid order item quantities
SELECT *
FROM dbo.OrderItems
WHERE Quantity <= 0
   OR UnitPrice < 0;

-- Test 2: Orders without order items
SELECT o.*
FROM dbo.Orders o
WHERE NOT EXISTS (
    SELECT 1
    FROM dbo.OrderItems oi
    WHERE oi.OrderId = o.Id
);

-- Test 3: Incorrect order subtotal
SELECT
    o.Id AS OrderId,
    o.Subtotal AS StoredSubtotal,
    SUM(oi.Quantity * oi.UnitPrice) AS ExpectedSubtotal,
    o.Subtotal -
        SUM(oi.Quantity * oi.UnitPrice) AS Difference
FROM dbo.Orders o
INNER JOIN dbo.OrderItems oi
    ON o.Id = oi.OrderId
GROUP BY
    o.Id,
    o.Subtotal
HAVING ABS(
    o.Subtotal -
    SUM(oi.Quantity * oi.UnitPrice)
) > 0.0001;

-- Test 4: Incorrect order total
SELECT
    Id AS OrderId,
    Subtotal,
    ShippingFee,
    TotalAmount,
    Subtotal + ShippingFee AS ExpectedTotal
FROM dbo.Orders
WHERE ABS(
    TotalAmount - (Subtotal + ShippingFee)
) > 0.0001;

-- Test 5: Invalid order status
SELECT *
FROM dbo.Orders
WHERE Status NOT IN (
    'Pending',
    'Confirmed',
    'Processing',
    'Shipped',
    'Delivered',
    'Cancelled'
);

-- Test 6: Payments without valid orders
SELECT p.*
FROM dbo.Payments p
LEFT JOIN dbo.Orders o
    ON p.OrderId = o.Id
WHERE o.Id IS NULL;

-- Test 7: Order items without valid orders
SELECT oi.*
FROM dbo.OrderItems oi
LEFT JOIN dbo.Orders o
    ON oi.OrderId = o.Id
WHERE o.Id IS NULL;

-- Test 8: Invalid payment status
SELECT *
FROM dbo.Payments
WHERE Status NOT IN (
    'Pending',
    'Paid',
    'Failed',
    'Refunded'
);