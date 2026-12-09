IF COL_LENGTH('dbo.Products','MinimumStock') IS NULL ALTER TABLE dbo.Products ADD MinimumStock INT NOT NULL DEFAULT 5 CHECK(MinimumStock>=0);
IF COL_LENGTH('dbo.InventoryTransactions','ReferenceNumber') IS NULL ALTER TABLE dbo.InventoryTransactions ADD ReferenceNumber NVARCHAR(100) NULL;
