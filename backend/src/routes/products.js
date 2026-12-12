import { Router } from "express";
import { query, route, fail, productInput } from "../utils.js";
import { requireUser, roles } from "./auth.js";
export const products = Router();
products.param("id", (_req, res, next, value) => {
	const id = Number(value);
	if (/^\d+$/.test(value) && id > 0 && id <= 2147483647) return next();
	res.status(404).json({ error: "Product not found" });
});
const select =
	"SELECT p.*,c.Name AS Category,b.Name AS Brand FROM dbo.Products p JOIN dbo.Categories c ON c.Id=p.CategoryId LEFT JOIN dbo.Brands b ON b.Id=p.BrandId";
const sortOptions = new Map([
	["priceAsc", "p.Price ASC, p.Id DESC"],
	["priceDesc", "p.Price DESC, p.Id DESC"],
	["name", "p.Name ASC, p.Id DESC"],
	["newest", "p.Id DESC"],
]);

// Category and brand: empty or 0 means "no filter"
function addIdFilter(value, name, column, conditions, args) {
	if (!value) return;

	const id = Number(value);
	if (!Number.isInteger(id) || id < 0) fail(400, `Invalid ${name}`);

	if (id > 0) {
		conditions.push(`${column} = :${name}`);
		args[name] = id;
	}
}

function addPriceFilter(value, name, label, operator, conditions, args) {
	if (value == null || value === "") return;

	const price = Number(value);
	if (!Number.isFinite(price) || price < 0) fail(400, `Invalid ${label} price`);

	conditions.push(`p.Price ${operator} :${name}`);
	args[name] = price;
}

function buildFilters(q) {
	const args = {};
	const conditions = ["p.Active = 1"];

	if (q.search) {
		conditions.push("(p.Name LIKE :search OR p.SKU LIKE :search)");
		args.search = `%${String(q.search).slice(0, 200)}%`;
	}

	addIdFilter(q.category, "category", "p.CategoryId", conditions, args);
	addIdFilter(q.brand, "brand", "p.BrandId", conditions, args);
	addPriceFilter(q.min, "min", "minimum", ">=", conditions, args);
	addPriceFilter(q.max, "max", "maximum", "<=", conditions, args);

	// Comparison is false when either bound is absent
	if (args.max < args.min) fail(400, "Invalid price range");

	return { where: `WHERE ${conditions.join(" AND ")}`, args };
}

products.get(
	"/",
	route(async (req, res) => {
		const q = req.query;

		const page = Math.max(
			1,
			Math.min(100000, Number.parseInt(q.page, 10) || 1),
		);

		const pageSize = 12;

		const { where, args: filterArgs } = buildFilters(q);

		const args = {
			...filterArgs,
			offset: (page - 1) * pageSize,
		};

		const sort = sortOptions.get(q.sort) || "p.Id DESC";

		// 7. Product query
		const sql = `
        SELECT
            p.*,
            c.Name AS Category,
            b.Name AS Brand
        FROM dbo.Products p
        LEFT JOIN dbo.Categories c
            ON c.Id = p.CategoryId
        LEFT JOIN dbo.Brands b
            ON b.Id = p.BrandId
        ${where}
        ORDER BY ${sort}
        OFFSET :offset ROWS
        FETCH NEXT 12 ROWS ONLY
    `;

		// 8. Count query
		const countSql = `
        SELECT COUNT(*) AS total
        FROM dbo.Products p
        ${where}
    `;

		try {
			console.log("Product SQL:", sql);

			const rows = await query(sql, args);

			// The count query takes the filters without the pagination offset
			const countRows = await query(countSql, filterArgs);

			const total = Number(countRows[0]?.total ?? 0);

			return res.json({
				rows,
				total,
				page,
			});
		} catch (error) {
			console.error("PRODUCT API ERROR");
			console.error("Product SQL:", sql);
			console.error("Count SQL:", countSql);
			console.dir(error, { depth: null });

			throw error;
		}
	}),
);

products.get(
	"/mine",
	requireUser,
	roles("Seller", "Administrator"),

	route(async (req, res) => {
		const sql = `
            SELECT
                p.*,
                c.Name AS Category,
                b.Name AS Brand
            FROM dbo.Products p
            INNER JOIN dbo.Categories c
                ON c.Id = p.CategoryId
            LEFT JOIN dbo.Brands b
                ON b.Id = p.BrandId
            WHERE p.Active = 1
              AND (
                  :admin = 1
                  OR p.SellerId = :id
              )
        `;

		const args = {
			admin: req.user.Role === "Administrator" ? 1 : 0,
			id: req.user.Id,
		};

		const rows = await query(sql, args);

		return res.json(rows);
	}),
);

products.get(
	"/:id",
	route(async (req, res) => {
		const [p] = await query(select + " WHERE p.Id=:id AND p.Active=1", {
			id: req.params.id,
		});
		if (!p) fail(404, "Product not found");
		res.json(p);
	}),
);
products.post(
	"/",
	requireUser,
	roles("Seller", "Administrator"),
	route(async (req, res) => {
		const p = productInput({
			...req.body,
			// Stock changes only through /api/inventory.
			Stock: 0,
		});

		const [row] = await query(
			`
            INSERT INTO dbo.Products (
                CategoryId,
                BrandId,
                SKU,
                Name,
                Price,
                Stock,
                Description,
                ImageUrl,
                SellerId
            )
            OUTPUT inserted.Id
            VALUES (
                :category,
                :brand,
                :sku,
                :name,
                :price,
                0,
                :description,
                :image,
                :seller
            )
        `,
			{
				...p,
				seller: req.user.Id,
			},
		);

		res.status(201).json(row);
	}),
);
products.put(
	"/:id",
	requireUser,
	roles("Seller", "Administrator"),
	route(async (req, res) => {
		const p = productInput({
			...req.body,
			// Stock changes only through /api/inventory.
			Stock: 0,
		});

		const rows = await query(
			`
            UPDATE dbo.Products
            SET
                CategoryId = :category,
                BrandId = :brand,
                SKU = :sku,
                Name = :name,
                Price = :price,
                Description = :description,
                ImageUrl = :image,
                UpdatedAt = SYSUTCDATETIME()

            OUTPUT inserted.Id

            WHERE Id = :id
              AND Active = 1
              AND (
                  :admin = 1
                  OR SellerId = :seller
              )
        `,
			{
				...p,
				id: req.params.id,
				seller: req.user.Id,
				admin: req.user.Role === "Administrator" ? 1 : 0,
			},
		);

		if (!rows.length) {
			fail(404, "Product not found");
		}

		res.json(rows[0]);
	}),
);
products.delete(
	"/:id",
	requireUser,
	roles("Seller", "Administrator"),
	route(async (req, res) => {
		const rows = await query(
			"UPDATE dbo.Products SET Active=0,UpdatedAt=SYSUTCDATETIME() OUTPUT inserted.Id WHERE Id=:id AND Active=1 AND (:admin=1 OR SellerId=:seller)",
			{
				id: req.params.id,
				seller: req.user.Id,
				admin: req.user.Role === "Administrator" ? 1 : 0,
			},
		);
		if (!rows.length) fail(404, "Product not found");
		res.sendStatus(204);
	}),
);
