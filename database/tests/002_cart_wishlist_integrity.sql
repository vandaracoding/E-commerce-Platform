USE E_commerce_Test;
GO

SET NOCOUNT ON;

PRINT 'TEST 002: Cart and Wishlist Integrity';

-- Test 1: Duplicate carts per customer
SELECT
    UserId,
    COUNT(*) AS Total
FROM dbo.Carts
GROUP BY UserId
HAVING COUNT(*) > 1;

-- Test 2: Duplicate products in the same cart
SELECT
    CartId,
    ProductId,
    COUNT(*) AS Total
FROM dbo.CartItems
GROUP BY CartId, ProductId
HAVING COUNT(*) > 1;

-- Test 3: Invalid cart quantity
SELECT *
FROM dbo.CartItems
WHERE Quantity <= 0
   OR Quantity IS NULL;

-- Test 4: Cart items with missing products
SELECT ci.*
FROM dbo.CartItems ci
LEFT JOIN dbo.Products p
    ON ci.ProductId = p.Id
WHERE p.Id IS NULL;

-- Test 5: Duplicate wishlists per customer
SELECT
    UserId,
    COUNT(*) AS Total
FROM dbo.Wishlists
GROUP BY UserId
HAVING COUNT(*) > 1;

-- Test 6: Duplicate wishlist products
SELECT
    WishlistId,
    ProductId,
    COUNT(*) AS Total
FROM dbo.WishlistItems
GROUP BY WishlistId, ProductId
HAVING COUNT(*) > 1;

-- Test 7: Wishlist items with missing products
SELECT wi.*
FROM dbo.WishlistItems wi
LEFT JOIN dbo.Products p
    ON wi.ProductId = p.Id
WHERE p.Id IS NULL;

-- Diagnostic: Cart quantity exceeds current stock
SELECT
    ci.CartId,
    ci.ProductId,
    p.Name,
    ci.Quantity,
    p.Stock
FROM dbo.CartItems ci
INNER JOIN dbo.Products p
    ON ci.ProductId = p.Id
WHERE ci.Quantity > p.Stock;