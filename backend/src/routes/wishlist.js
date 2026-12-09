import { Router } from "express";
import { QueryTypes } from "sequelize";
import { db } from "../db.js";
import { route, fail } from "../utils.js";
import { requireUser } from "./auth.js";

export const wishlist = Router();

wishlist.use(requireUser);

// SQL SELECT helper
const select = (sql, replacements = {}, transaction) =>
	db.query(sql, {
		replacements,
		transaction,
		type: QueryTypes.SELECT,
	});

// SQL INSERT, UPDATE, DELETE helper
const execute = (sql, replacements = {}, transaction) =>
	db.query(sql, {
		replacements,
		transaction,
	});

// Validate ID
function positiveInt(value, name) {
	if (
		!["number", "string"].includes(typeof value) ||
		!/^\d+$/.test(String(value))
	) {
		fail(400, `Invalid ${name}`);
	}

	const number = Number(value);

	if (!Number.isInteger(number) || number < 1 || number > 2147483647) {
		fail(400, `Invalid ${name}`);
	}

	return number;
}

// Get or create wishlist
async function getWishlistId(userId, transaction) {
	const [existing] = await select(
		`SELECT Id
         FROM dbo.Wishlists WITH (UPDLOCK, HOLDLOCK)
         WHERE UserId = :userId`,
		{ userId },
		transaction,
	);

	if (existing) {
		return existing.Id;
	}

	const [created] = await select(
		`INSERT INTO dbo.Wishlists (UserId)
         OUTPUT inserted.Id
         VALUES (:userId)`,
		{ userId },
		transaction,
	);

	return created.Id;
}

// Retrieve wishlist details
async function getWishlist(userId, transaction) {
	const items = await select(
		`SELECT
            wi.Id,
            wi.ProductId,
            p.Name,
            p.SKU,
            p.Price,
            p.Stock,
            p.Active,
            p.ImageUrl,
            c.Name AS Category,
            b.Name AS Brand,
            wi.CreatedAt
         FROM dbo.Wishlists w
         INNER JOIN dbo.WishlistItems wi
             ON w.Id = wi.WishlistId
         INNER JOIN dbo.Products p
             ON wi.ProductId = p.Id
         INNER JOIN dbo.Categories c
             ON p.CategoryId = c.Id
         LEFT JOIN dbo.Brands b
             ON p.BrandId = b.Id
         WHERE w.UserId = :userId
         ORDER BY wi.Id DESC`,
		{ userId },
		transaction,
	);

	return {
		items,
		itemCount: items.length,
	};
}

// Get or create shopping cart
async function getCartId(userId, transaction) {
	const [existing] = await select(
		`SELECT Id
         FROM dbo.Carts WITH (UPDLOCK, HOLDLOCK)
         WHERE UserId = :userId`,
		{ userId },
		transaction,
	);

	if (existing) {
		return existing.Id;
	}

	const [created] = await select(
		`INSERT INTO dbo.Carts (UserId)
         OUTPUT inserted.Id
         VALUES (:userId)`,
		{ userId },
		transaction,
	);

	return created.Id;
}

// GET /api/wishlist
wishlist.get(
	"/",
	route(async (req, res) => {
		const result = await db.transaction(async (transaction) => {
			await getWishlistId(req.user.Id, transaction);

			return getWishlist(req.user.Id, transaction);
		});

		res.json(result);
	}),
);

// POST /api/wishlist/items
wishlist.post(
	"/items",
	route(async (req, res) => {
		const userId = req.user.Id;

		const productId = positiveInt(req.body?.productId, "product ID");

		const result = await db.transaction(async (transaction) => {
			const wishlistId = await getWishlistId(userId, transaction);

			const [product] = await select(
				`SELECT Id, Active
                     FROM dbo.Products WITH (UPDLOCK, HOLDLOCK)
                     WHERE Id = :productId`,
				{ productId },
				transaction,
			);

			if (!product || !product.Active) {
				fail(404, "Product is unavailable");
			}

			const [existing] = await select(
				`SELECT Id
                     FROM dbo.WishlistItems
                     WHERE WishlistId = :wishlistId
                       AND ProductId = :productId`,
				{ wishlistId, productId },
				transaction,
			);

			// Adding an existing product
			// does not create a duplicate
			if (!existing) {
				await execute(
					`INSERT INTO dbo.WishlistItems
                            (WishlistId, ProductId)
                         VALUES
                            (:wishlistId, :productId)`,
					{ wishlistId, productId },
					transaction,
				);
			}

			return getWishlist(userId, transaction);
		});

		res.json(result);
	}),
);

// DELETE /api/wishlist/items/:id
wishlist.delete(
	"/items/:id",
	route(async (req, res) => {
		const userId = req.user.Id;

		const id = positiveInt(req.params.id, "wishlist item ID");

		const result = await db.transaction(async (transaction) => {
			const wishlistId = await getWishlistId(userId, transaction);

			const deleted = await select(
				`DELETE FROM dbo.WishlistItems
                     OUTPUT deleted.Id
                     WHERE Id = :id
                       AND WishlistId = :wishlistId`,
				{ id, wishlistId },
				transaction,
			);

			if (!deleted.length) {
				fail(404, "Wishlist item not found");
			}

			return getWishlist(userId, transaction);
		});

		res.json(result);
	}),
);

// DELETE /api/wishlist
wishlist.delete(
	"/",
	route(async (req, res) => {
		const userId = req.user.Id;

		const result = await db.transaction(async (transaction) => {
			const wishlistId = await getWishlistId(userId, transaction);

			await execute(
				`DELETE FROM dbo.WishlistItems
                     WHERE WishlistId = :wishlistId`,
				{ wishlistId },
				transaction,
			);

			return getWishlist(userId, transaction);
		});

		res.json(result);
	}),
);

// POST /api/wishlist/items/:id/move-to-cart
wishlist.post(
	"/items/:id/move-to-cart",
	route(async (req, res) => {
		const userId = req.user.Id;

		const id = positiveInt(req.params.id, "wishlist item ID");

		const result = await db.transaction(async (transaction) => {
			// Lock cart before modifying it
			const cartId = await getCartId(userId, transaction);

			const wishlistId = await getWishlistId(userId, transaction);

			const [item] = await select(
				`SELECT
                        wi.Id,
                        wi.ProductId,
                        p.Stock,
                        p.Active
                     FROM dbo.WishlistItems wi
                     INNER JOIN dbo.Products p
                         WITH (UPDLOCK, HOLDLOCK)
                         ON wi.ProductId = p.Id
                     WHERE wi.Id = :id
                       AND wi.WishlistId = :wishlistId`,
				{ id, wishlistId },
				transaction,
			);

			if (!item) {
				fail(404, "Wishlist item not found");
			}

			if (!item.Active) {
				fail(409, "Product is unavailable");
			}

			const productId = item.ProductId;

			const [existing] = await select(
				`SELECT Id, Quantity
                     FROM dbo.CartItems
                     WHERE CartId = :cartId
                       AND ProductId = :productId`,
				{ cartId, productId },
				transaction,
			);

			const quantity = Number(existing?.Quantity ?? 0) + 1;

			if (quantity > 999) {
				fail(400, "Maximum quantity is 999");
			}

			if (quantity > Number(item.Stock)) {
				fail(409, "Insufficient stock");
			}

			// Add or update cart item
			if (existing) {
				await execute(
					`UPDATE dbo.CartItems
                         SET Quantity = :quantity,
                             UpdatedAt = SYSUTCDATETIME()
                         WHERE Id = :cartItemId
                           AND CartId = :cartId`,
					{
						quantity,
						cartItemId: existing.Id,
						cartId,
					},
					transaction,
				);
			} else {
				await execute(
					`INSERT INTO dbo.CartItems
                            (CartId, ProductId, Quantity)
                         VALUES
                            (:cartId, :productId, :quantity)`,
					{
						cartId,
						productId,
						quantity,
					},
					transaction,
				);
			}

			// Update cart timestamp
			await execute(
				`UPDATE dbo.Carts
                     SET UpdatedAt = SYSUTCDATETIME()
                     WHERE Id = :cartId`,
				{ cartId },
				transaction,
			);

			// Remove wishlist item only after
			// successfully adding it to the cart
			await execute(
				`DELETE FROM dbo.WishlistItems
                     WHERE Id = :id
                       AND WishlistId = :wishlistId`,
				{ id, wishlistId },
				transaction,
			);

			return getWishlist(userId, transaction);
		});

		res.json(result);
	}),
);
