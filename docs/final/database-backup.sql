USE [master];
GO

SET NOCOUNT ON;

--------------------------------------------------
-- PrismTech Final Project Database Backup
-- Database: E_commerce
-- SQL Server: 2022
--------------------------------------------------

IF DB_ID(N'E_commerce') IS NULL
BEGIN
    THROW 50001, 'E_commerce database does not exist.', 1;
END;

--------------------------------------------------
-- 1. Check database status
--------------------------------------------------

SELECT
    name AS DatabaseName,
    state_desc AS DatabaseStatus,
    recovery_model_desc AS RecoveryModel
FROM sys.databases
WHERE name = N'E_commerce';

--------------------------------------------------
-- 2. Create full database backup
--------------------------------------------------

BACKUP DATABASE [E_commerce]
TO DISK =
    N'D:\PrismTech-Submission\Database\E_commerce.bak'
WITH
    COPY_ONLY,
    CHECKSUM,
    COMPRESSION,
    STATS = 10;

--------------------------------------------------
-- 3. Verify backup
--------------------------------------------------

RESTORE VERIFYONLY
FROM DISK =
    N'D:\PrismTech-Submission\Database\E_commerce.bak'
WITH CHECKSUM;

--------------------------------------------------
-- 4. Display backup information
--------------------------------------------------

RESTORE HEADERONLY
FROM DISK =
    N'D:\PrismTech-Submission\Database\E_commerce.bak';

--------------------------------------------------
-- 5. Display logical database files
--------------------------------------------------

RESTORE FILELISTONLY
FROM DISK =
    N'D:\PrismTech-Submission\Database\E_commerce.bak';
GO