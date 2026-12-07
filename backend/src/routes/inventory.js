import { Router } from "express";
import { QueryTypes } from "sequelize";
import { db } from "../db.js";
import { route, fail } from "../utils.js";
import { requireUser } from "./auth.js";

export const inventory = Router();

// ==========================================
// 1. Authorization
// ==========================================

inventory.use(requireUser);

inventory.use((req, res, next) => {
	const role = String(req.user?.Role).toLowerCase();

	if (role !== "administrator") {
		return res.status(403).json({
			error: "Administrator access required",
		});
	}

	next();
});

// ==========================================
// 2. Database helpers
// ==========================================

const select = (sql, replacements, transaction) =>
	db.query(sql, {
		replacements,
		transaction,
		type: QueryTypes.SELECT,
	});

const execute = (sql, replacements, transaction) =>
	db.query(sql, {
		replacements,
		transaction,
	});

// ==========================================
// 3. Validation helpers
// ==========================================

function integer(value, name, minimum = 1) {
	if (
		!["number", "string"].includes(typeof value) ||
		!/^\d+$/.test(String(value))
	) {
		fail(400, `Invalid ${name}`);
	}

	const number = Number(value);

	if (!Number.isInteger(number) || number < minimum || number > 2147483647) {
		fail(400, `Invalid ${name}`);
	}

	return number;
}

function text(value, name, maxLength, required = false) {
	if (value == null && !required) {
		return null;
	}

	if (
		typeof value !== "string" ||
		value.trim().length > maxLength ||
		(required && !value.trim())
	) {
		fail(400, `Invalid ${name}`);
	}

	return value.trim() || null;
}

// ==========================================
// 4. Inventory dashboard
// ==========================================

inventory.get(
	"/dashboard",
	route(async (_req, res) => {
		const [summary] = await select(`
            SELECT
                COUNT(*) AS TotalProducts,

                COALESCE(
                    SUM(CAST(Stock AS BIGINT)), 0
                ) AS TotalStock,

                COUNT(CASE
                    WHEN Stock > MinimumStock
                    THEN 1 END
                ) AS InStockProducts,

                COUNT(CASE
                    WHEN Stock > 0
                     AND Stock <= MinimumStock
                    THEN 1 END
                ) AS LowStockProducts,

                COUNT(CASE
                    WHEN Stock = 0
                    THEN 1 END
                ) AS OutOfStockProducts,

                COALESCE(
                    SUM(Price * Stock), 0
                ) AS InventoryRetailValue

            FROM dbo.Products
            WHERE Active = 1
        `);

		res.json(summary);
	}),
);

// ==========================================
// 5. Product inventory list
// ==========================================

inventory.get(
	"/products",
	route(async (req, res) => {
		const search = text(req.query.search ?? "", "search", 150) || "";

		const status = req.query.status || "ALL";

		const allowed = ["ALL", "IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"];

		if (!allowed.includes(status)) {
			fail(400, "Invalid stock status");
		}

		const page = integer(req.query.page ?? 1, "page");

		const limit = Math.min(integer(req.query.limit ?? 20, "limit"), 100);

		const offset = (page - 1) * limit;

		const params = {
			search: `%${search}%`,
			status,
			offset,
			limit,
		};

		const where = `
            WHERE p.Active = 1
              AND (
                  p.Name LIKE :search
                  OR p.SKU LIKE :search
              )
              AND (
                  :status = 'ALL'

                  OR (
                      :status = 'IN_STOCK'
                      AND p.Stock > p.MinimumStock
                  )

                  OR (
                      :status = 'LOW_STOCK'
                      AND p.Stock > 0
                      AND p.Stock <= p.MinimumStock
                  )

                  OR (
                      :status = 'OUT_OF_STOCK'
                      AND p.Stock = 0
                  )
              )
        `;

		const items = await select(
			`
            SELECT
                p.Id,
                p.SKU,
                p.Name,
                p.Price,
                p.Stock,
                p.MinimumStock,

                p.Price * p.Stock AS RetailValue,

                CASE
                    WHEN p.Stock = 0
                        THEN 'OUT_OF_STOCK'

                    WHEN p.Stock <= p.MinimumStock
                        THEN 'LOW_STOCK'

                    ELSE 'IN_STOCK'
                END AS StockStatus

            FROM dbo.Products p

            ${where}

            ORDER BY p.Stock, p.Id

            OFFSET :offset ROWS
            FETCH NEXT :limit ROWS ONLY
        `,
			params,
		);

		const [count] = await select(
			`
            SELECT COUNT(*) AS Total
            FROM dbo.Products p
            ${where}
        `,
			params,
		);

		res.json({
			items,
			page,
			limit,
			total: Number(count.Total),
			totalPages: Math.ceil(Number(count.Total) / limit),
		});
	}),
);

// ==========================================
// 6. Transactional stock movement
// ==========================================

async function moveStock(req, type) {
	const productId = integer(req.body?.productId, "productId");

	const quantity = integer(
		req.body?.quantity,
		"quantity",
		type === "ADJUSTMENT" ? 0 : 1,
	);

	const note = text(req.body?.note, "note", 250, true);

	const reference = text(req.body?.referenceNumber, "referenceNumber", 100);

	return db.transaction(async (transaction) => {
		// Lock product until transaction finishes.
		const [product] = await select(
			`
            SELECT
                Id,
                Name,
                Stock,
                Active
            FROM dbo.Products
                WITH (UPDLOCK, HOLDLOCK)
            WHERE Id = :productId
        `,
			{
				productId,
			},
			transaction,
		);

		if (!product) {
			fail(404, "Product not found");
		}

		const stockBefore = Number(product.Stock);

		let stockAfter;

		switch (type) {
			case "PURCHASE":
				stockAfter = stockBefore + quantity;
				break;

			case "STOCK_OUT":
				stockAfter = stockBefore - quantity;
				break;

			case "ADJUSTMENT":
				stockAfter = quantity;
				break;

			default:
				fail(400, "Invalid transaction type");
		}

		if (stockAfter < 0 || stockAfter > 2147483647) {
			fail(409, "Invalid resulting stock balance");
		}

		const quantityChange = stockAfter - stockBefore;

		if (quantityChange === 0) {
			fail(400, "Stock balance is unchanged");
		}

		// Update current stock.
		await execute(
			`
            UPDATE dbo.Products
            SET
                Stock = :stockAfter,
                UpdatedAt = SYSUTCDATETIME()
            WHERE Id = :productId
        `,
			{
				productId,
				stockAfter,
			},
			transaction,
		);

		// Insert stock movement history.
		await execute(
			`
            INSERT INTO dbo.InventoryTransactions (
                ProductId,
                OrderId,
                TransactionType,
                QuantityChange,
                StockBefore,
                StockAfter,
                ChangedBy,
                Note,
                ReferenceNumber
            )
            VALUES (
                :productId,
                NULL,
                :type,
                :quantityChange,
                :stockBefore,
                :stockAfter,
                :userId,
                :note,
                :reference
            )
        `,
			{
				productId,
				type,
				quantityChange,
				stockBefore,
				stockAfter,
				userId: req.user.Id,
				note,
				reference,
			},
			transaction,
		);

		return {
			productId,
			productName: product.Name,
			transactionType: type,
			quantityChange,
			stockBefore,
			stockAfter,
			referenceNumber: reference,
			message: "Inventory updated successfully",
		};
	});
}

// ==========================================
// 7. Stock in
// ==========================================

inventory.post(
	"/stock-in",
	route(async (req, res) => {
		const result = await moveStock(req, "PURCHASE");

		res.status(201).json(result);
	}),
);

// ==========================================
// 8. Stock out
// ==========================================

inventory.post(
	"/stock-out",
	route(async (req, res) => {
		const result = await moveStock(req, "STOCK_OUT");

		res.status(201).json(result);
	}),
);

// ==========================================
// 9. Physical stock adjustment
// ==========================================

inventory.post(
	"/adjustment",
	route(async (req, res) => {
		const result = await moveStock(req, "ADJUSTMENT");

		res.status(201).json(result);
	}),
);

// ==========================================
// 10. Update minimum stock
// ==========================================

inventory.patch(
	"/products/:id/minimum-stock",
	route(async (req, res) => {
		const productId = integer(req.params.id, "productId");

		const minimumStock = integer(req.body?.minimumStock, "minimumStock", 0);

		const result = await select(
			`
            UPDATE dbo.Products
            SET
                MinimumStock = :minimumStock,
                UpdatedAt = SYSUTCDATETIME()

            OUTPUT
                inserted.Id,
                inserted.Name,
                inserted.Stock,
                inserted.MinimumStock

            WHERE Id = :productId
        `,
			{
				productId,
				minimumStock,
			},
		);

		if (!result.length) {
			fail(404, "Product not found");
		}

		res.json(result[0]);
	}),
);

// ==========================================
// 11. Inventory transaction history
// ==========================================

inventory.get(
	"/history",
	route(async (req, res) => {
		const productId =
			req.query.productId == null
				? null
				: integer(req.query.productId, "productId");

		const type = req.query.type || null;

		const allowedTypes = [
			"PURCHASE",
			"SALE",
			"RETURN",
			"CANCELLATION",
			"STOCK_OUT",
			"ADJUSTMENT",
		];

		if (type && !allowedTypes.includes(type)) {
			fail(400, "Invalid transaction type");
		}

		const page = integer(req.query.page ?? 1, "page");

		const limit = Math.min(integer(req.query.limit ?? 20, "limit"), 100);

		const params = {
			productId,
			type,
			limit,
			offset: (page - 1) * limit,
		};

		const where = `
            WHERE (
                :productId IS NULL
                OR it.ProductId = :productId
            )
            AND (
                :type IS NULL
                OR it.TransactionType = :type
            )
        `;

		const items = await select(
			`
            SELECT
                it.Id,
                it.ProductId,
                p.SKU,
                p.Name AS ProductName,
                it.OrderId,
                it.TransactionType,
                it.QuantityChange,
                it.StockBefore,
                it.StockAfter,
                it.ReferenceNumber,
                it.Note,
                it.CreatedAt,
                u.Name AS ChangedByName

            FROM dbo.InventoryTransactions it

            INNER JOIN dbo.Products p
                ON it.ProductId = p.Id

            LEFT JOIN dbo.Users u
                ON it.ChangedBy = u.Id

            ${where}

            ORDER BY it.CreatedAt DESC, it.Id DESC

            OFFSET :offset ROWS
            FETCH NEXT :limit ROWS ONLY
        `,
			params,
		);

		const [count] = await select(
			`
            SELECT COUNT(*) AS Total
            FROM dbo.InventoryTransactions it
            ${where}
        `,
			params,
		);

		res.json({
			items,
			page,
			limit,
			total: Number(count.Total),
			totalPages: Math.ceil(Number(count.Total) / limit),
		});
	}),
);
