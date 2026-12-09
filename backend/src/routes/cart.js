import { Router } from "express";
import { QueryTypes } from "sequelize";
import { db } from "../db.js";
import { route, fail } from "../utils.js";
import { requireUser } from "./auth.js";

export const cart = Router();

cart.use(requireUser);

// Parameterized SQL helper
const select = (sql, replacements = {}, transaction) =>
	db.query(sql, {
		replacements,
		transaction,
		type: QueryTypes.SELECT,
	});

// Validate positive integers
function positiveInt(value, name, max = 2147483647) {
	if (
		!["number", "string"].includes(typeof value) ||
		!/^\d+$/.test(String(value))
	) {
		fail(400, `Invalid ${name}`);
	}

	const number = Number(value);

	if (!Number.isInteger(number) || number < 1 || number > max) {
		fail(400, `Invalid ${name}`);
	}

	return number;
}

// Create or retrieve the user's cart.
// Serialize concurrent modifications to the same cart.
async function getCartId(userId, transaction) {
	const [existing] = await select(
		`SELECT Id
         FROM dbo.Carts WITH (UPDLOCK, HOLDLOCK)
         WHERE UserId = :userId`,
		{ userId },
		transaction,
	);

	if (existing) return existing.Id;

	const [created] = await select(
		`INSERT INTO dbo.Carts (UserId)
         OUTPUT inserted.Id
         VALUES (:userId)`,
		{ userId },
		transaction,
	);

	return created.Id;
}

// Retrieve shopping cart details
async function getCart(userId, transaction) {
	const items = await select(
		`SELECT
            ci.Id,
            ci.ProductId,
            p.Name,
            p.SKU,
            p.Price,
            p.Stock,
            p.Active,
            p.ImageUrl,
            ci.Quantity,
            CAST(
                p.Price * ci.Quantity AS DECIMAL(19,4)
            ) AS LineTotal,
            CASE
                WHEN p.Active = 1
                 AND p.Stock >= ci.Quantity
                THEN 1 ELSE 0
            END AS Available
         FROM dbo.Carts c
         INNER JOIN dbo.CartItems ci
             ON c.Id = ci.CartId
         INNER JOIN dbo.Products p
             ON ci.ProductId = p.Id
         WHERE c.UserId = :userId
         ORDER BY ci.Id DESC`,
		{ userId },
		transaction,
	);

	const [summary] = await select(
		`SELECT
            COUNT(*) AS itemCount,
            COALESCE(
                SUM(CAST(ci.Quantity AS BIGINT)), 0
            ) AS totalQuantity,
            COALESCE(
                SUM(p.Price * ci.Quantity), 0
            ) AS subtotal
         FROM dbo.Carts c
         INNER JOIN dbo.CartItems ci
             ON c.Id = ci.CartId
         INNER JOIN dbo.Products p
             ON ci.ProductId = p.Id
         WHERE c.UserId = :userId`,
		{ userId },
		transaction,
	);

	return {
		items,
		itemCount: Number(summary.itemCount),
		totalQuantity: Number(summary.totalQuantity),
		subtotal: summary.subtotal,
		canCheckout:
			items.length > 0 && items.every((item) => Number(item.Available) === 1),
	};
}

// Update cart timestamp
async function touchCart(cartId, transaction) {
	await db.query(
		`UPDATE dbo.Carts
         SET UpdatedAt = SYSUTCDATETIME()
         WHERE Id = :cartId`,
		{
			replacements: { cartId },
			transaction,
		},
	);
}

// GET /api/cart
cart.get(
	"/",
	route(async (req, res) => {
		const result = await db.transaction(async (transaction) => {
			await getCartId(req.user.Id, transaction);
			return getCart(req.user.Id, transaction);
		});

		res.json(result);
	}),
);

// POST /api/cart/items
cart.post(
	"/items",
	route(async (req, res) => {
		const userId = req.user.Id;

		const productId = positiveInt(req.body?.productId, "product ID");

		const quantity = positiveInt(req.body?.quantity ?? 1, "quantity", 999);

		const result = await db.transaction(async (transaction) => {
			const cartId = await getCartId(userId, transaction);

			const [product] = await select(
				`SELECT Id, Stock, Active
                     FROM dbo.Products WITH (UPDLOCK, HOLDLOCK)
                     WHERE Id = :productId`,
				{ productId },
				transaction,
			);

			if (!product || !product.Active) {
				fail(404, "Product is unavailable");
			}

			const [existing] = await select(
				`SELECT Id, Quantity
                     FROM dbo.CartItems
                     WHERE CartId = :cartId
                       AND ProductId = :productId`,
				{ cartId, productId },
				transaction,
			);

			const newQuantity = Number(existing?.Quantity ?? 0) + quantity;

			if (newQuantity > 999) {
				fail(400, "Maximum quantity is 999");
			}

			if (newQuantity > Number(product.Stock)) {
				fail(409, "Insufficient stock");
			}

			if (existing) {
				await db.query(
					`UPDATE dbo.CartItems
                         SET Quantity = :newQuantity,
                             UpdatedAt = SYSUTCDATETIME()
                         WHERE Id = :id
                           AND CartId = :cartId`,
					{
						replacements: {
							newQuantity,
							id: existing.Id,
							cartId,
						},
						transaction,
					},
				);
			} else {
				await db.query(
					`INSERT INTO dbo.CartItems
                            (CartId, ProductId, Quantity)
                         VALUES
                            (:cartId, :productId, :quantity)`,
					{
						replacements: {
							cartId,
							productId,
							quantity,
						},
						transaction,
					},
				);
			}

			await touchCart(cartId, transaction);

			return getCart(userId, transaction);
		});

		res.json(result);
	}),
);

// PUT /api/cart/items/:id
cart.put(
	"/items/:id",
	route(async (req, res) => {
		const userId = req.user.Id;

		const id = positiveInt(req.params.id, "cart item ID");

		const quantity = positiveInt(req.body?.quantity, "quantity", 999);

		const result = await db.transaction(async (transaction) => {
			const cartId = await getCartId(userId, transaction);

			const [item] = await select(
				`SELECT
                        ci.Id,
                        p.Stock,
                        p.Active
                     FROM dbo.CartItems ci
                     INNER JOIN dbo.Products p
                         WITH (UPDLOCK, HOLDLOCK)
                         ON ci.ProductId = p.Id
                     WHERE ci.Id = :id
                       AND ci.CartId = :cartId`,
				{ id, cartId },
				transaction,
			);

			if (!item) {
				fail(404, "Cart item not found");
			}

			if (!item.Active) {
				fail(409, "Product is unavailable");
			}

			if (quantity > Number(item.Stock)) {
				fail(409, "Insufficient stock");
			}

			await db.query(
				`UPDATE dbo.CartItems
                     SET Quantity = :quantity,
                         UpdatedAt = SYSUTCDATETIME()
                     WHERE Id = :id
                       AND CartId = :cartId`,
				{
					replacements: {
						id,
						cartId,
						quantity,
					},
					transaction,
				},
			);

			await touchCart(cartId, transaction);

			return getCart(userId, transaction);
		});

		res.json(result);
	}),
);

// DELETE /api/cart/items/:id
cart.delete(
	"/items/:id",
	route(async (req, res) => {
		const userId = req.user.Id;

		const id = positiveInt(req.params.id, "cart item ID");

		const result = await db.transaction(async (transaction) => {
			const cartId = await getCartId(userId, transaction);

			const deleted = await select(
				`DELETE FROM dbo.CartItems
                     OUTPUT deleted.Id
                     WHERE Id = :id
                       AND CartId = :cartId`,
				{ id, cartId },
				transaction,
			);

			if (!deleted.length) {
				fail(404, "Cart item not found");
			}

			await touchCart(cartId, transaction);

			return getCart(userId, transaction);
		});

		res.json(result);
	}),
);

// DELETE /api/cart
cart.delete(
	"/",
	route(async (req, res) => {
		const userId = req.user.Id;

		const result = await db.transaction(async (transaction) => {
			const cartId = await getCartId(userId, transaction);

			await db.query(
				`DELETE FROM dbo.CartItems
                     WHERE CartId = :cartId`,
				{
					replacements: { cartId },
					transaction,
				},
			);

			await touchCart(cartId, transaction);

			return getCart(userId, transaction);
		});

		res.json(result);
	}),
);
