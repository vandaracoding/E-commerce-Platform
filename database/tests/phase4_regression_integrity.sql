
USE [E_commerce_Test];
GO

SET NOCOUNT ON;
SET XACT_ABORT ON;

IF DB_NAME() <> N'E_commerce_Test'
BEGIN
    THROW 51000,
        'Regression tests require E_commerce_Test.',
        1;
END;

DECLARE @Results TABLE
(
    TestId VARCHAR(20),
    TestName NVARCHAR(200),
    ViolationCount BIGINT,
    TestStatus VARCHAR(10)
);

----------------------------------------------------
-- DB-01: Negative product stock
----------------------------------------------------

INSERT INTO @Results
SELECT
    'DB-01',
    N'Negative product stock',
    COUNT_BIG(*),
    CASE
        WHEN COUNT_BIG(*) = 0 THEN 'PASS'
        ELSE 'FAIL'
    END
FROM dbo.Products
WHERE Stock < 0;

----------------------------------------------------
-- DB-02: Invalid minimum stock
----------------------------------------------------

INSERT INTO @Results
SELECT
    'DB-02',
    N'Invalid minimum stock',
    COUNT_BIG(*),
    CASE
        WHEN COUNT_BIG(*) = 0 THEN 'PASS'
        ELSE 'FAIL'
    END
FROM dbo.Products
WHERE MinimumStock < 0
   OR MinimumStock IS NULL;

----------------------------------------------------
-- DB-03: Orphan category references
----------------------------------------------------

INSERT INTO @Results
SELECT
    'DB-03',
    N'Orphan category references',
    COUNT_BIG(*),
    CASE
        WHEN COUNT_BIG(*) = 0 THEN 'PASS'
        ELSE 'FAIL'
    END
FROM dbo.Products AS P
LEFT JOIN dbo.Categories AS C
    ON P.CategoryId = C.Id
WHERE C.Id IS NULL;

----------------------------------------------------
-- DB-04: Orphan brand references
----------------------------------------------------

INSERT INTO @Results
SELECT
    'DB-04',
    N'Orphan brand references',
    COUNT_BIG(*),
    CASE
        WHEN COUNT_BIG(*) = 0 THEN 'PASS'
        ELSE 'FAIL'
    END
FROM dbo.Products AS P
LEFT JOIN dbo.Brands AS B
    ON P.BrandId = B.Id
WHERE P.BrandId IS NOT NULL
  AND B.Id IS NULL;

----------------------------------------------------
-- DB-05: Orphan product owners
----------------------------------------------------

INSERT INTO @Results
SELECT
    'DB-05',
    N'Orphan product owners',
    COUNT_BIG(*),
    CASE
        WHEN COUNT_BIG(*) = 0 THEN 'PASS'
        ELSE 'FAIL'
    END
FROM dbo.Products AS P
LEFT JOIN dbo.Users AS U
    ON P.SellerId = U.Id
WHERE P.SellerId IS NOT NULL
  AND U.Id IS NULL;

----------------------------------------------------
-- DB-06: Duplicate product SKU
----------------------------------------------------

INSERT INTO @Results
SELECT
    'DB-06',
    N'Duplicate product SKU groups',
    COUNT_BIG(*),
    CASE
        WHEN COUNT_BIG(*) = 0 THEN 'PASS'
        ELSE 'FAIL'
    END
FROM
(
    SELECT SKU
    FROM dbo.Products
    GROUP BY SKU
    HAVING COUNT_BIG(*) > 1
) AS D;

----------------------------------------------------
-- Detailed test results
----------------------------------------------------

SELECT
    TestId,
    TestName,
    ViolationCount,
    TestStatus
FROM @Results
ORDER BY TestId;

----------------------------------------------------
-- Test summary
----------------------------------------------------

SELECT
    COUNT(*) AS TotalTests,
    SUM(
        CASE WHEN TestStatus = 'PASS'
             THEN 1 ELSE 0 END
    ) AS PassedTests,
    SUM(
        CASE WHEN TestStatus = 'FAIL'
             THEN 1 ELSE 0 END
    ) AS FailedTests,
    CAST(
        100.0 *
        SUM(
            CASE WHEN TestStatus = 'PASS'
                 THEN 1 ELSE 0 END
        ) / NULLIF(COUNT(*), 0)
        AS DECIMAL(5, 2)
    ) AS PassRate
FROM @Results;

----------------------------------------------------
-- Fail script if any violation exists
----------------------------------------------------

IF EXISTS
(
    SELECT 1
    FROM @Results
    WHERE TestStatus = 'FAIL'
)
BEGIN
    THROW 51001,
        'One or more database integrity tests failed.',
        1;
END;

PRINT 'All Phase 4 regression integrity checks passed.';
