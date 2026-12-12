/*
    Phase 4.2.2 - Dashboard Index Review
    File: 007_admin_dashboard_index_review.sql

    Read-only index inspection and performance tests.
    Proposed indexes are not created automatically.
*/

USE [E_commerce_Test];
GO

SET NOCOUNT ON;

-- ==========================================
-- 1. Existing index definitions
-- ==========================================

SELECT
    T.name AS TableName,
    I.name AS IndexName,
    I.type_desc AS IndexType,
    I.is_unique AS IsUnique,
    I.is_disabled AS IsDisabled,
    IC.key_ordinal AS KeyOrdinal,
    C.name AS ColumnName,
    IC.is_included_column AS IsIncluded,
    I.filter_definition AS FilterDefinition

FROM sys.tables T

INNER JOIN sys.indexes I
    ON T.object_id = I.object_id

INNER JOIN sys.index_columns IC
    ON I.object_id = IC.object_id
    AND I.index_id = IC.index_id

INNER JOIN sys.columns C
    ON IC.object_id = C.object_id
    AND IC.column_id = C.column_id

WHERE T.name IN (
    'Orders',
    'Payments',
    'Users',
    'Products'
)
AND I.index_id > 0

ORDER BY
    T.name,
    I.name,
    IC.key_ordinal,
    IC.index_column_id;

-- ==========================================
-- 2. Index usage statistics
-- ==========================================

SELECT
    T.name AS TableName,
    I.name AS IndexName,
    COALESCE(S.user_seeks, 0) AS UserSeeks,
    COALESCE(S.user_scans, 0) AS UserScans,
    COALESCE(S.user_lookups, 0) AS UserLookups,
    COALESCE(S.user_updates, 0) AS UserUpdates

FROM sys.tables T

INNER JOIN sys.indexes I
    ON T.object_id = I.object_id

LEFT JOIN sys.dm_db_index_usage_stats S
    ON S.database_id = DB_ID()
    AND S.object_id = I.object_id
    AND S.index_id = I.index_id

WHERE T.name IN (
    'Orders',
    'Payments',
    'Users',
    'Products'
)
AND I.index_id > 0

ORDER BY T.name, I.name;

-- ==========================================
-- 3. Baseline query performance
-- ==========================================

DECLARE @Today DATE =
    CAST(DATEADD(HOUR, 7, SYSUTCDATETIME()) AS DATE);

DECLARE @StartUtc DATETIME2 =
    DATEADD(
        HOUR,
        -7,
        CAST(DATEADD(DAY, -29, @Today) AS DATETIME2)
    );

DECLARE @EndUtc DATETIME2 =
    DATEADD(
        HOUR,
        -7,
        CAST(DATEADD(DAY, 1, @Today) AS DATETIME2)
    );

SET STATISTICS IO ON;
SET STATISTICS TIME ON;

SELECT
    COUNT_BIG(*) AS TotalOrders,
    SUM(TotalAmount) AS GrossOrderValue

FROM dbo.Orders

WHERE Currency = 'USD'
  AND CreatedAt >= @StartUtc
  AND CreatedAt < @EndUtc;

SET STATISTICS IO OFF;
SET STATISTICS TIME OFF;