USE [master];
GO

--------------------------------------------------
-- 1. Verify the supplied backup
--------------------------------------------------

RESTORE VERIFYONLY
FROM DISK =
    N'D:\PrismTech-Submission\Database\E_commerce.bak'
WITH CHECKSUM;
GO

--------------------------------------------------
-- 2. Identify logical database file names
--------------------------------------------------

RESTORE FILELISTONLY
FROM DISK =
    N'D:\PrismTech-Submission\Database\E_commerce.bak';
GO

--------------------------------------------------
-- 3. Identify default SQL Server directories
--------------------------------------------------

SELECT
    SERVERPROPERTY('InstanceDefaultDataPath')
        AS DefaultDataPath,

    SERVERPROPERTY('InstanceDefaultLogPath')
        AS DefaultLogPath;
GO

--------------------------------------------------
-- 4. Restore database
-- Replace placeholders before execution.
-- This section is intentionally commented out.
--------------------------------------------------

/*

IF DB_ID(N'E_commerce_RestoreCheck') IS NOT NULL
BEGIN
    THROW 50002, 'Target database already exists.', 1;
END;

RESTORE DATABASE [E_commerce_RestoreCheck]
FROM DISK =
    N'D:\PrismTech-Submission\Database\E_commerce.bak'
WITH
    MOVE N'<LogicalDataName>'
        TO N'<DataDirectory>\E_commerce_RestoreCheck.mdf',

    MOVE N'<LogicalLogName>'
        TO N'<LogDirectory>\E_commerce_RestoreCheck_log.ldf',

    CHECKSUM,
    RECOVERY,
    STATS = 10;

*/

--------------------------------------------------
-- 5. Verify restored database status
--------------------------------------------------

SELECT
    name,
    state_desc,
    recovery_model_desc
FROM sys.databases
WHERE name = N'E_commerce_RestoreCheck';
GO