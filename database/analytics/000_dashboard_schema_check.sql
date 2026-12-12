/*
    PrismTech E-Commerce Platform
    Phase 4.2.2 - Dashboard Schema Verification
    File: 000_dashboard_schema_check.sql
*/

USE [E_commerce_Test];
GO

SET NOCOUNT ON;

IF DB_NAME() <> 'E_commerce_Test'
    THROW 51000, 'Incorrect test database.', 1;

-- 1. Required columns

DECLARE @RequiredColumns TABLE (
    TableName SYSNAME,
    ColumnName SYSNAME
);

INSERT INTO @RequiredColumns
VALUES
    ('Orders', 'Id'),
    ('Orders', 'OrderNumber'),
    ('Orders', 'UserId'),
    ('Orders', 'TotalAmount'),
    ('Orders', 'Currency'),
    ('Orders', 'Status'),
    ('Orders', 'CreatedAt'),

    ('Payments', 'Id'),
    ('Payments', 'OrderId'),
    ('Payments', 'PaymentMethodId'),
    ('Payments', 'Amount'),
    ('Payments', 'Currency'),
    ('Payments', 'Status'),
    ('Payments', 'PaidAt'),

    ('PaymentMethods', 'Id'),
    ('PaymentMethods', 'Code'),

    ('Users', 'Id'),
    ('Users', 'Name'),
    ('Users', 'Role'),
    ('Users', 'Active'),
    ('Users', 'CreatedAt'),

    ('Products', 'Id'),
    ('Products', 'CategoryId'),
    ('Products', 'SKU'),
    ('Products', 'Name'),
    ('Products', 'Price'),
    ('Products', 'Stock'),
    ('Products', 'MinimumStock'),
    ('Products', 'Active'),

    ('Categories', 'Id'),
    ('Categories', 'Name'),

    ('OrderItems', 'OrderId'),
    ('OrderItems', 'ProductId'),
    ('OrderItems', 'Quantity'),
    ('OrderItems', 'UnitPrice');

-- 2. Check missing columns

SELECT
    R.TableName,
    R.ColumnName,
    CASE
        WHEN C.COLUMN_NAME IS NULL THEN 'MISSING'
        ELSE 'PASS'
    END AS ValidationStatus
FROM @RequiredColumns R
LEFT JOIN INFORMATION_SCHEMA.COLUMNS C
    ON C.TABLE_SCHEMA = 'dbo'
    AND C.TABLE_NAME = R.TableName
    AND C.COLUMN_NAME = R.ColumnName
ORDER BY
    R.TableName,
    R.ColumnName;

IF EXISTS (
    SELECT 1
    FROM @RequiredColumns R
    WHERE NOT EXISTS (
        SELECT 1
        FROM INFORMATION_SCHEMA.COLUMNS C
        WHERE C.TABLE_SCHEMA = 'dbo'
          AND C.TABLE_NAME = R.TableName
          AND C.COLUMN_NAME = R.ColumnName
    )
)
    THROW 51001, 'Required dashboard columns are missing.', 1;

-- 3. Verify order statuses

SELECT
    Status,
    COUNT_BIG(*) AS TotalOrders
FROM dbo.Orders
GROUP BY Status;

-- 4. Verify payment statuses

SELECT
    Status,
    COUNT_BIG(*) AS TotalPayments
FROM dbo.Payments
GROUP BY Status;

-- 5. Verify currencies

SELECT
    Currency,
    COUNT_BIG(*) AS TotalOrders
FROM dbo.Orders
GROUP BY Currency;

SELECT
    Currency,
    COUNT_BIG(*) AS TotalPayments
FROM dbo.Payments
GROUP BY Currency;

-- 6. Verify payment methods

SELECT
    Id,
    Code,
    Name,
    Active
FROM dbo.PaymentMethods;

-- 7. Verify timestamp defaults

SELECT
    T.name AS TableName,
    C.name AS ColumnName,
    D.definition AS DefaultDefinition
FROM sys.default_constraints D
INNER JOIN sys.tables T
    ON D.parent_object_id = T.object_id
INNER JOIN sys.columns C
    ON D.parent_object_id = C.object_id
    AND D.parent_column_id = C.column_id
WHERE T.name IN (
    'Orders',
    'Users',
    'Payments',
    'Products'
)
AND C.name = 'CreatedAt';

PRINT 'Dashboard schema verification completed.';