USE E_commerce_Test;
GO

SET NOCOUNT ON;

PRINT 'TEST 001: Database Integrity';

-- Test 1: Required tables
DECLARE @RequiredTables TABLE (
    TableName SYSNAME
);

INSERT INTO @RequiredTables
VALUES
    ('Categories'),
    ('Brands'),
    ('Products'),
    ('Users'),
    ('RefreshTokens'),
    ('PasswordResetTokens'),
    ('Carts'),
    ('CartItems'),
    ('Wishlists'),
    ('WishlistItems'),
    ('CustomerAddresses'),
    ('Orders'),
    ('OrderItems'),
    ('PaymentMethods'),
    ('Payments'),
    ('OrderStatusHistory'),
    ('InventoryTransactions');

SELECT
    TableName,
    CASE
        WHEN OBJECT_ID('dbo.' + TableName, 'U') IS NOT NULL
        THEN 'PASS'
        ELSE 'FAIL'
    END AS TestResult
FROM @RequiredTables;

-- Test 2: Required inventory columns
SELECT
    ColumnName,
    CASE
        WHEN COL_LENGTH('dbo.Products', ColumnName) IS NOT NULL
        THEN 'PASS'
        ELSE 'FAIL'
    END AS TestResult
FROM (
    VALUES ('Stock'), ('MinimumStock')
) v(ColumnName);

-- Test 3: Disabled or untrusted foreign keys
SELECT
    name AS ConstraintName,
    OBJECT_NAME(parent_object_id) AS TableName,
    is_disabled,
    is_not_trusted
FROM sys.foreign_keys
WHERE is_disabled = 1
   OR is_not_trusted = 1;

-- Test 4: Disabled or untrusted check constraints
SELECT
    name AS ConstraintName,
    OBJECT_NAME(parent_object_id) AS TableName
FROM sys.check_constraints
WHERE is_disabled = 1
   OR is_not_trusted = 1;

-- Test 5: Existing constraint violations
DBCC CHECKCONSTRAINTS WITH ALL_CONSTRAINTS;