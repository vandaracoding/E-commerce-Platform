import { Router } from "express";
import { QueryTypes } from "sequelize";
import { db } from "../db.js";
import { route, fail } from "../utils.js";
import { requireUser } from "./auth.js";

export const orders = Router();

orders.use(requireUser);

// ==========================================
// 1. SQL helpers
// ==========================================

const select = (sql, replacements = {}, transaction) =>
	db.query(sql, {
		replacements,
		transaction,
		type: QueryTypes.SELECT,
	});

const execute = (sql, replacements = {}, transaction) =>
	db.query(sql, {
		replacements,
		transaction,
	});

// ==========================================
// 2. Authorization and validation
// ==========================================

const isAdmin = (user) => user?.Role === "Administrator";

function adminOnly(req, res, next) {
	if (!isAdmin(req.user)) {
		return res.status(403).json({
			error: "Administrator access required",
		});
	}

	next();
}

function positiveId(value) {
	if (!/^\d+$/.test(String(value))) {
		fail(400, "Invalid ID");
	}

	const id = Number(value);

	if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
		fail(400, "Invalid ID");
	}

	return id;
}

const transitions = {
	Pending: ["Confirmed", "Cancelled"],
	Confirmed: ["Processing", "Cancelled"],
	Processing: ["Shipped", "Cancelled"],
	Shipped: ["Delivered"],
	Delivered: [],
	Cancelled: [],
};

function validateStatus(status) {
	if (typeof status !== "string" || !Object.hasOwn(transitions, status)) {
		fail(400, "Invalid order status");
	}
}

function validateNote(value) {
	if (value == null) return null;

	if (typeof value !== "string" || value.length > 250) {
		fail(400, "Invalid note");
	}

	return value.trim() || null;
}

// ==========================================
// 3. Get order details
// ==========================================

async function getOrderDetails(orderId, user, transaction) {
	const [order] = await select(
		`SELECT
            o.*,
            u.Name AS CustomerName,
            u.Email AS CustomerEmail
         FROM dbo.Orders o
         INNER JOIN dbo.Users u
             ON o.UserId = u.Id
         WHERE o.Id = :orderId
           AND (
               :admin = 1
               OR o.UserId = :userId
           )`,
		{
			orderId,
			userId: user.Id,
			admin: isAdmin(user) ? 1 : 0,
		},
		transaction,
	);

	if (!order) {
		fail(404, "Order not found");
	}

	const items = await select(
		`SELECT
            *,
            CAST(UnitPrice * Quantity AS DECIMAL(19,4)) AS LineTotal
         FROM dbo.OrderItems
         WHERE OrderId = :orderId
         ORDER BY Id`,
		{ orderId },
		transaction,
	);

	const payments = await select(
		`SELECT
            p.*,
            pm.Code AS PaymentCode,
            pm.Name AS PaymentMethod
         FROM dbo.Payments p
         INNER JOIN dbo.PaymentMethods pm
             ON p.PaymentMethodId = pm.Id
         WHERE p.OrderId = :orderId
         ORDER BY p.Id DESC`,
		{ orderId },
		transaction,
	);

	const history = await select(
		`SELECT
            h.Id,
            h.OldStatus,
            h.NewStatus,
            h.Note,
            h.CreatedAt
         FROM dbo.OrderStatusHistory h
         WHERE h.OrderId = :orderId
         ORDER BY h.CreatedAt, h.Id`,
		{ orderId },
		transaction,
	);

	return {
		order,
		items,
		payments,
		history,
	};
}

// ==========================================
// 4. List orders with pagination
// ==========================================

async function listOrders(req, admin = false) {
	const page = positiveId(req.query.page ?? 1);

	const limit = Math.min(positiveId(req.query.limit ?? 20), 100);

	const offset = (page - 1) * limit;

	const status = req.query.status || null;

	const search = String(req.query.search ?? "")
		.trim()
		.slice(0, 150);

	if (status) {
		validateStatus(status);
	}

	const replacements = {
		userId: req.user.Id,
		admin: admin ? 1 : 0,
		status,
		search: `%${search}%`,
		offset,
		limit,
	};

	const where = `
        WHERE (
            :admin = 1
            OR o.UserId = :userId
        )
        AND (
            :status IS NULL
            OR o.Status = :status
        )
        AND (
            o.OrderNumber LIKE :search
            OR u.Name LIKE :search
            OR u.Email LIKE :search
        )
    `;

	const items = await select(
		`SELECT
            o.Id,
            o.OrderNumber,
            o.UserId,
            u.Name AS CustomerName,
            o.Status,
            o.TotalAmount,
            o.Currency,
            o.CreatedAt,
            payment.PaymentStatus,
            payment.PaymentMethod,
            (
                SELECT COUNT(*)
                FROM dbo.OrderItems oi
                WHERE oi.OrderId = o.Id
            ) AS ItemCount
         FROM dbo.Orders o
         INNER JOIN dbo.Users u
             ON o.UserId = u.Id
         OUTER APPLY (
             SELECT TOP 1
                 p.Status AS PaymentStatus,
                 pm.Name AS PaymentMethod
             FROM dbo.Payments p
             INNER JOIN dbo.PaymentMethods pm
                 ON p.PaymentMethodId = pm.Id
             WHERE p.OrderId = o.Id
             ORDER BY p.Id DESC
         ) payment
         ${where}
         ORDER BY o.CreatedAt DESC, o.Id DESC
         OFFSET :offset ROWS
         FETCH NEXT :limit ROWS ONLY`,
		replacements,
	);

	const [count] = await select(
		`SELECT COUNT(*) AS Total
         FROM dbo.Orders o
         INNER JOIN dbo.Users u
             ON o.UserId = u.Id
         ${where}`,
		replacements,
	);

	return {
		items,
		page,
		limit,
		total: Number(count.Total),
		totalPages: Math.ceil(Number(count.Total) / limit),
	};
}

// ==========================================
// 5. Lock order before modification
// ==========================================

async function lockOrder(orderId, transaction) {
	const [order] = await select(
		`SELECT *
         FROM dbo.Orders WITH (UPDLOCK, HOLDLOCK)
         WHERE Id = :orderId`,
		{ orderId },
		transaction,
	);

	if (!order) {
		fail(404, "Order not found");
	}

	return order;
}

// ==========================================
// 6. Save order status history
// ==========================================

async function recordHistory(
	orderId,
	oldStatus,
	newStatus,
	userId,
	note,
	transaction,
) {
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
            :oldStatus,
            :newStatus,
            :userId,
            :note
         )`,
		{
			orderId,
			oldStatus,
			newStatus,
			userId,
			note,
		},
		transaction,
	);
}

// ==========================================
// 7. Cancel order and restore stock
// ==========================================

async function cancelOrder(order, userId, note, transaction) {
	const orderId = order.Id;

	if (!transitions[order.Status]?.includes("Cancelled")) {
		fail(409, "Order cannot be cancelled");
	}

	// Only simulated paid payments can be
	// automatically refunded in this version.
	const unsupported = await select(
		`SELECT p.Id
         FROM dbo.Payments p
         INNER JOIN dbo.PaymentMethods pm
             ON p.PaymentMethodId = pm.Id
         WHERE p.OrderId = :orderId
           AND p.Status = 'Paid'
           AND pm.Code <> 'SIMULATED'`,
		{ orderId },
		transaction,
	);

	if (unsupported.length) {
		fail(409, "Paid order requires manual refund handling");
	}

	const items = await select(
		`SELECT
            ProductId,
            SUM(Quantity) AS Quantity
         FROM dbo.OrderItems
         WHERE OrderId = :orderId
         GROUP BY ProductId
         ORDER BY ProductId`,
		{ orderId },
		transaction,
	);

	if (!items.length) {
		fail(409, "Order has no items");
	}

	for (const item of items) {
		const quantity = Number(item.Quantity);

		// Restore product inventory
		const [stock] = await select(
			`UPDATE dbo.Products
             SET Stock = Stock + :quantity
             OUTPUT
                 deleted.Stock AS StockBefore,
                 inserted.Stock AS StockAfter
             WHERE Id = :productId`,
			{
				productId: item.ProductId,
				quantity,
			},
			transaction,
		);

		if (!stock) {
			fail(409, "Product no longer exists");
		}

		// Record inventory restoration
		await execute(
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
                'RETURN',
                :quantity,
                :stockBefore,
                :stockAfter,
                :userId,
                'Order cancellation'
             )`,
			{
				productId: item.ProductId,
				orderId,
				quantity,
				stockBefore: stock.StockBefore,
				stockAfter: stock.StockAfter,
				userId,
			},
			transaction,
		);
	}

	// Cancel pending payments
	await execute(
		`UPDATE dbo.Payments
         SET Status = 'Cancelled'
         WHERE OrderId = :orderId
           AND Status = 'Pending'`,
		{ orderId },
		transaction,
	);

	// Refund simulated payments only
	await execute(
		`UPDATE p
         SET Status = 'Refunded'
         FROM dbo.Payments p
         INNER JOIN dbo.PaymentMethods pm
             ON p.PaymentMethodId = pm.Id
         WHERE p.OrderId = :orderId
           AND p.Status = 'Paid'
           AND pm.Code = 'SIMULATED'`,
		{ orderId },
		transaction,
	);

	// Update order status
	await execute(
		`UPDATE dbo.Orders
         SET Status = 'Cancelled'
         WHERE Id = :orderId`,
		{ orderId },
		transaction,
	);

	// Record cancellation history
	await recordHistory(
		orderId,
		order.Status,
		"Cancelled",
		userId,
		note || "Order cancelled",
		transaction,
	);
}

// ==========================================
// 8. Admin: dashboard
// GET /api/orders/admin/dashboard
// ==========================================

orders.get(
	"/admin/dashboard",
	adminOnly,
	route(async (req, res) => {
		const [summary] = await select(
			`SELECT
                COUNT(*) AS TotalOrders,

                COUNT(CASE
                    WHEN Status = 'Pending'
                    THEN 1 END) AS PendingOrders,

                COUNT(CASE
                    WHEN Status = 'Confirmed'
                    THEN 1 END) AS ConfirmedOrders,

                COUNT(CASE
                    WHEN Status = 'Processing'
                    THEN 1 END) AS ProcessingOrders,

                COUNT(CASE
                    WHEN Status = 'Shipped'
                    THEN 1 END) AS ShippedOrders,

                COUNT(CASE
                    WHEN Status = 'Delivered'
                    THEN 1 END) AS DeliveredOrders,

                COUNT(CASE
                    WHEN Status = 'Cancelled'
                    THEN 1 END) AS CancelledOrders,

                COALESCE(SUM(CASE
                    WHEN Status <> 'Cancelled'
                    THEN TotalAmount
                    ELSE 0 END), 0)
                    AS TotalOrderValue,

                COALESCE(SUM(CASE
                    WHEN Status = 'Delivered'
                    THEN TotalAmount
                    ELSE 0 END), 0)
                    AS DeliveredOrderValue

             FROM dbo.Orders`,
		);

		const [payment] = await select(
			`SELECT
                COALESCE(SUM(CASE
                    WHEN p.Status = 'Paid'
                    THEN p.Amount
                    ELSE 0 END), 0)
                    AS RecordedPaidAmount,

                COALESCE(SUM(CASE
                    WHEN p.Status = 'Paid'
                     AND pm.Code = 'COD'
                    THEN p.Amount
                    ELSE 0 END), 0)
                    AS CollectedCODAmount,

                COALESCE(SUM(CASE
                    WHEN p.Status = 'Pending'
                    THEN p.Amount
                    ELSE 0 END), 0)
                    AS PendingAmount

             FROM dbo.Payments p
             INNER JOIN dbo.PaymentMethods pm
                 ON p.PaymentMethodId = pm.Id`,
		);

		res.json({
			...summary,
			...payment,
		});
	}),
);

// ==========================================
// 9. Admin: view all orders
// GET /api/orders/admin/all
// ==========================================

orders.get(
	"/admin/all",
	adminOnly,
	route(async (req, res) => {
		res.json(await listOrders(req, true));
	}),
);

// ==========================================
// 10. Admin: update order status
// PATCH /api/orders/admin/:id/status
// ==========================================

orders.patch(
	"/admin/:id/status",
	adminOnly,
	route(async (req, res) => {
		const orderId = positiveId(req.params.id);

		const status = req.body?.status;

		const note = validateNote(req.body?.note);

		validateStatus(status);

		const result = await db.transaction(async (transaction) => {
			const order = await lockOrder(orderId, transaction);

			if (!transitions[order.Status]?.includes(status)) {
				fail(409, `Cannot change ${order.Status} to ${status}`);
			}

			if (status === "Cancelled") {
				await cancelOrder(order, req.user.Id, note, transaction);
			} else {
				await execute(
					`UPDATE dbo.Orders
                         SET Status = :status
                         WHERE Id = :orderId`,
					{ status, orderId },
					transaction,
				);

				await recordHistory(
					orderId,
					order.Status,
					status,
					req.user.Id,
					note,
					transaction,
				);
			}

			return getOrderDetails(orderId, req.user, transaction);
		});

		res.json(result);
	}),
);

// ==========================================
// 11. Admin: confirm COD payment
// PATCH /api/orders/admin/:id/payment
// ==========================================

orders.patch(
	"/admin/:id/payment",
	adminOnly,
	route(async (req, res) => {
		const orderId = positiveId(req.params.id);

		if (req.body?.status !== "Paid") {
			fail(400, "Only Paid status is supported");
		}

		const result = await db.transaction(async (transaction) => {
			const order = await lockOrder(orderId, transaction);

			if (order.Status !== "Delivered") {
				fail(409, "COD payment requires a delivered order");
			}

			const updated = await select(
				`UPDATE p
                     SET Status = 'Paid',
                         PaidAt = SYSUTCDATETIME()
                     OUTPUT inserted.Id
                     FROM dbo.Payments p
                     INNER JOIN dbo.PaymentMethods pm
                         ON p.PaymentMethodId = pm.Id
                     WHERE p.OrderId = :orderId
                       AND p.Status = 'Pending'
                       AND pm.Code = 'COD'`,
				{ orderId },
				transaction,
			);

			if (!updated.length) {
				fail(409, "No pending COD payment found");
			}

			return getOrderDetails(orderId, req.user, transaction);
		});

		res.json(result);
	}),
);

// ==========================================
// 12. Customer: view own orders
// GET /api/orders
// ==========================================

orders.get(
	"/",
	route(async (req, res) => {
		res.json(await listOrders(req));
	}),
);

// ==========================================
// 13. Customer/Admin: view order details
// GET /api/orders/:id
// ==========================================

orders.get(
	"/:id",
	route(async (req, res) => {
		const orderId = positiveId(req.params.id);

		res.json(await getOrderDetails(orderId, req.user));
	}),
);

// ==========================================
// 14. Customer/Admin: cancel order
// POST /api/orders/:id/cancel
// ==========================================

orders.post(
	"/:id/cancel",
	route(async (req, res) => {
		const orderId = positiveId(req.params.id);

		const note = validateNote(req.body?.note);

		const result = await db.transaction(async (transaction) => {
			const order = await lockOrder(orderId, transaction);

			const admin = isAdmin(req.user);

			if (!admin && Number(order.UserId) !== Number(req.user.Id)) {
				fail(404, "Order not found");
			}

			if (!admin && order.Status !== "Pending") {
				fail(409, "Only pending orders can be cancelled by customers");
			}

			await cancelOrder(order, req.user.Id, note, transaction);

			return getOrderDetails(orderId, req.user, transaction);
		});

		res.json(result);
	}),
);
