import { Router } from "express";
import { QueryTypes } from "sequelize";
import { randomUUID } from "node:crypto";
import { db } from "../db.js";
import { route, fail } from "../utils.js";
import { requireUser } from "./auth.js";

export const checkout = Router();

checkout.use(requireUser);

// SQL helpers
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

// Generate unique order number
function generateOrderNumber() {
	const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");

	return `PT-${date}-${randomUUID()}`;
}

// Retrieve cart products
async function getCartItems(cartId, transaction, lockProducts = false) {
	const lock = lockProducts ? "WITH (UPDLOCK, HOLDLOCK)" : "";

	return select(
		`SELECT
            ci.Id,
            ci.ProductId,
            ci.Quantity,
            p.Name,
            p.SKU,
            p.Price,
            p.Stock,
            p.Active,
            p.ImageUrl,
            CAST(
                p.Price * ci.Quantity
                AS DECIMAL(19,4)
            ) AS LineTotal
         FROM dbo.CartItems ci
         INNER JOIN dbo.Products p ${lock}
             ON ci.ProductId = p.Id
         WHERE ci.CartId = :cartId
         ORDER BY p.Id`,
		{ cartId },
		transaction,
	);
}

// Validate cart items
function validateCart(items) {
	if (!items.length) {
		fail(400, "Shopping cart is empty");
	}

	for (const item of items) {
		if (!item.Active) {
			fail(409, `${item.Name} is unavailable`);
		}

		if (Number(item.Quantity) <= 0 || Number(item.Quantity) > 999) {
			fail(400, `Invalid quantity for ${item.Name}`);
		}

		if (Number(item.Quantity) > Number(item.Stock)) {
			fail(409, `Insufficient stock for ${item.Name}`);
		}
	}
}

// Calculate totals using SQL decimal arithmetic
async function getTotals(cartId, transaction) {
	const [result] = await select(
		`SELECT
            CAST(
                COALESCE(
                    SUM(p.Price * ci.Quantity),
                    0
                ) AS DECIMAL(19,4)
            ) AS Subtotal
         FROM dbo.CartItems ci
         INNER JOIN dbo.Products p
             ON ci.ProductId = p.Id
         WHERE ci.CartId = :cartId`,
		{ cartId },
		transaction,
	);

	return result;
}

// GET /api/checkout/payment-methods
checkout.get(
	"/payment-methods",
	route(async (_req, res) => {
		const items = await select(
			`SELECT Id, Code, Name
             FROM dbo.PaymentMethods
             WHERE Active = 1
               AND Code IN ('COD', 'SIMULATED')
             ORDER BY Id`,
		);

		res.json(items);
	}),
);

// GET /api/checkout/summary
checkout.get(
	"/summary",
	route(async (req, res) => {
		const result = await db.transaction(async (transaction) => {
			const [cart] = await select(
				`SELECT Id
                     FROM dbo.Carts
                     WITH (UPDLOCK, HOLDLOCK)
                     WHERE UserId = :userId`,
				{
					userId: req.user.Id,
				},
				transaction,
			);

			if (!cart) {
				fail(400, "Shopping cart is empty");
			}

			const items = await getCartItems(cart.Id, transaction, true);

			validateCart(items);

			const totals = await getTotals(cart.Id, transaction);

			return {
				items,
				subtotal: totals.Subtotal,
				shippingFee: 0,
				totalAmount: totals.Subtotal,
				currency: "USD",
			};
		});

		res.json(result);
	}),
);

// POST /api/checkout
checkout.post(
	"/",
	route(async (req, res) => {
		const userId = req.user.Id;

		const addressId = Number(req.body?.addressId);

		const paymentCode = req.body?.paymentCode;

		if (
			!Number.isInteger(addressId) ||
			addressId <= 0 ||
			addressId > 2147483647
		) {
			fail(400, "Invalid delivery address");
		}

		if (!["COD", "SIMULATED"].includes(paymentCode)) {
			fail(400, "Invalid payment method");
		}

		const result = await db.transaction(async (transaction) => {
			// 1. Lock customer's cart
			const [cart] = await select(
				`SELECT Id
                     FROM dbo.Carts
                     WITH (UPDLOCK, HOLDLOCK)
                     WHERE UserId = :userId`,
				{ userId },
				transaction,
			);

			if (!cart) {
				fail(400, "Shopping cart is empty");
			}

			const cartId = cart.Id;

			// 2. Validate address ownership
			const [address] = await select(
				`SELECT *
                     FROM dbo.CustomerAddresses
                     WHERE Id = :addressId
                       AND UserId = :userId`,
				{
					addressId,
					userId,
				},
				transaction,
			);

			if (!address) {
				fail(404, "Delivery address not found");
			}

			// 3. Validate payment method
			const [paymentMethod] = await select(
				`SELECT Id, Code, Name
                     FROM dbo.PaymentMethods
                     WHERE Code = :paymentCode
                       AND Active = 1`,
				{ paymentCode },
				transaction,
			);

			if (!paymentMethod) {
				fail(400, "Payment method unavailable");
			}

			// 4. Lock and validate products
			const items = await getCartItems(cartId, transaction, true);

			validateCart(items);

			// 5. Calculate server-side totals
			const totals = await getTotals(cartId, transaction);

			const subtotal = totals.Subtotal;

			const shippingFee = 0;

			const orderNumber = generateOrderNumber();

			const shippingAddress = [
				address.AddressLine,
				address.District,
				address.Province,
				address.Country,
			]
				.filter(Boolean)
				.join(", ");

			// 6. Create order
			const [order] = await select(
				`INSERT INTO dbo.Orders (
                        OrderNumber,
                        UserId,
                        RecipientName,
                        Phone,
                        ShippingAddress,
                        Subtotal,
                        ShippingFee,
                        Currency,
                        Status
                     )
                     OUTPUT inserted.*
                     VALUES (
                        :orderNumber,
                        :userId,
                        :recipientName,
                        :phone,
                        :shippingAddress,
                        :subtotal,
                        :shippingFee,
                        'USD',
                        'Pending'
                     )`,
				{
					orderNumber,
					userId,
					recipientName: address.RecipientName,
					phone: address.Phone,
					shippingAddress,
					subtotal,
					shippingFee,
				},
				transaction,
			);

			const orderId = order.Id;

			// 7. Create order items
			for (const item of items) {
				await execute(
					// NOSONAR: queries in one transaction must run in order
					`INSERT INTO dbo.OrderItems (
                            OrderId,
                            ProductId,
                            ProductName,
                            SKU,
                            UnitPrice,
                            Quantity
                         )
                         VALUES (
                            :orderId,
                            :productId,
                            :productName,
                            :sku,
                            :unitPrice,
                            :quantity
                         )`,
					{
						orderId,
						productId: item.ProductId,
						productName: item.Name,
						sku: item.SKU,
						unitPrice: item.Price,
						quantity: item.Quantity,
					},
					transaction,
				);

				// 8. Deduct stock safely
				const [stock] = await select(
					// NOSONAR: queries in one transaction must run in order
					`UPDATE dbo.Products
                         SET Stock = Stock - :quantity
                         OUTPUT
                            deleted.Stock AS StockBefore,
                            inserted.Stock AS StockAfter
                         WHERE Id = :productId
                           AND Active = 1
                           AND Stock >= :quantity`,
					{
						productId: item.ProductId,
						quantity: item.Quantity,
					},
					transaction,
				);

				if (!stock) {
					fail(409, `Insufficient stock for ${item.Name}`);
				}

				// 9. Record inventory movement
				await execute(
					// NOSONAR: queries in one transaction must run in order
					`INSERT INTO dbo.InventoryTransactions (
                            ProductId,
                            OrderId,
                            TransactionType,
                            QuantityChange,
                            StockBefore,
                            StockAfter,
                            ChangedBy,
                            Note
                         )
                         VALUES (
                            :productId,
                            :orderId,
                            'SALE',
                            :quantityChange,
                            :stockBefore,
                            :stockAfter,
                            :userId,
                            'Customer checkout'
                         )`,
					{
						productId: item.ProductId,
						orderId,
						quantityChange: -Number(item.Quantity),
						stockBefore: stock.StockBefore,
						stockAfter: stock.StockAfter,
						userId,
					},
					transaction,
				);
			}

			// 10. Create payment record
			const isSimulated = paymentCode === "SIMULATED";

			const paymentStatus = isSimulated ? "Paid" : "Pending";

			const transactionReference = isSimulated ? `SIM-${randomUUID()}` : null;

			await execute(
				`INSERT INTO dbo.Payments (
                        OrderId,
                        PaymentMethodId,
                        Amount,
                        Currency,
                        TransactionReference,
                        Status,
                        PaidAt
                     )
                     SELECT
                        Id,
                        :paymentMethodId,
                        TotalAmount,
                        Currency,
                        :transactionReference,
                        :paymentStatus,
                        CASE
                            WHEN :paymentStatus = 'Paid'
                            THEN SYSUTCDATETIME()
                            ELSE NULL
                        END
                     FROM dbo.Orders
                     WHERE Id = :orderId`,
				{
					orderId,
					paymentMethodId: paymentMethod.Id,
					transactionReference,
					paymentStatus,
				},
				transaction,
			);

			// 11. Record initial order status
			await execute(
				`INSERT INTO dbo.OrderStatusHistory (
                        OrderId,
                        OldStatus,
                        NewStatus,
                        ChangedBy,
                        Note
                     )
                     VALUES (
                        :orderId,
                        NULL,
                        'Pending',
                        :userId,
                        'Order created'
                     )`,
				{
					orderId,
					userId,
				},
				transaction,
			);

			// 12. Clear shopping cart
			await execute(
				`DELETE FROM dbo.CartItems
                     WHERE CartId = :cartId`,
				{ cartId },
				transaction,
			);

			await execute(
				`UPDATE dbo.Carts
                     SET UpdatedAt = SYSUTCDATETIME()
                     WHERE Id = :cartId`,
				{ cartId },
				transaction,
			);

			// Transaction commits automatically
			// when this callback succeeds
			return {
				message: "Order placed successfully",
				orderId,
				orderNumber,
				status: "Pending",
				paymentMethod: paymentCode,
				paymentStatus,
				totalAmount: order.TotalAmount,
				currency: "USD",
			};
		});

		res.status(201).json(result);
	}),
);
