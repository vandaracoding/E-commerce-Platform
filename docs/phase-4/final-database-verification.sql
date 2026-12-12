USE [E_commerce_Test];
GO

SET NOCOUNT ON;

IF DB_NAME() <> N'E_commerce_Test'
BEGIN
    THROW 50001, 'Incorrect testing database.', 1;
END;

--------------------------------------------------
-- 1. Database environment
--------------------------------------------------

SELECT
    @@SERVERNAME AS ServerName,
    DB_NAME() AS DatabaseName,
    SYSDATETIME() AS VerificationDate,
    SERVERPROPERTY('ProductVersion') AS SQLVersion;

--------------------------------------------------
-- 2. Database status
--------------------------------------------------

SELECT
    name AS DatabaseName,
    state_desc AS DatabaseStatus,
    recovery_model_desc AS RecoveryModel,
    compatibility_level AS CompatibilityLevel
FROM sys.databases
WHERE database_id = DB_ID();

--------------------------------------------------
-- 3. Existing application tables
--------------------------------------------------

SELECT
    SCHEMA_NAME(schema_id) AS SchemaName,
    name AS TableName,
    create_date AS CreatedDate
FROM sys.tables
ORDER BY SchemaName, TableName;

--------------------------------------------------
-- 4. Table record counts
--------------------------------------------------

SELECT
    s.name AS SchemaName,
    t.name AS TableName,
    SUM(p.rows) AS ApproximateTotalRows
FROM sys.tables AS t
INNER JOIN sys.schemas AS s
    ON t.schema_id = s.schema_id
INNER JOIN sys.partitions AS p
    ON t.object_id = p.object_id
WHERE p.index_id IN (0, 1)
GROUP BY
    s.name,
    t.name
ORDER BY
    s.name,
    t.name;

--------------------------------------------------
-- 5. Tables without primary keys
--------------------------------------------------

SELECT
    SCHEMA_NAME(t.schema_id) AS SchemaName,
    t.name AS TableName
FROM sys.tables AS t
WHERE NOT EXISTS
(
    SELECT 1
    FROM sys.key_constraints AS k
    WHERE k.parent_object_id = t.object_id
      AND k.type = 'PK'
);

--------------------------------------------------
-- 6. Disabled or untrusted foreign keys
--------------------------------------------------

SELECT
    OBJECT_SCHEMA_NAME(parent_object_id) AS SchemaName,
    OBJECT_NAME(parent_object_id) AS TableName,
    name AS ForeignKeyName,
    is_disabled,
    is_not_trusted
FROM sys.foreign_keys
WHERE is_disabled = 1
   OR is_not_trusted = 1;

--------------------------------------------------
-- 7. Disabled or untrusted check constraints
--------------------------------------------------

SELECT
    OBJECT_SCHEMA_NAME(parent_object_id) AS SchemaName,
    OBJECT_NAME(parent_object_id) AS TableName,
    name AS ConstraintName,
    is_disabled,
    is_not_trusted
FROM sys.check_constraints
WHERE is_disabled = 1
   OR is_not_trusted = 1;

--------------------------------------------------
-- 8. Disabled triggers
--------------------------------------------------

SELECT
    OBJECT_NAME(parent_id) AS TableName,
    name AS TriggerName,
    is_disabled
FROM sys.triggers
WHERE is_disabled = 1
  AND parent_class = 1;

--------------------------------------------------
-- 9. Validate existing constraints
--------------------------------------------------

DBCC CHECKCONSTRAINTS
WITH ALL_CONSTRAINTS, ALL_ERRORMSGS;

--------------------------------------------------
-- 10. Physical database integrity
--------------------------------------------------

DBCC CHECKDB (N'E_commerce_Test')
WITH PHYSICAL_ONLY, NO_INFOMSGS, ALL_ERRORMSGS;

--------------------------------------------------
-- 11. Verification execution completed
--------------------------------------------------

SELECT
    'Verification execution completed. Review all results.'
        AS VerificationStatus,
    SYSDATETIME() AS CompletedAt;