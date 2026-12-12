import { QueryTypes } from "sequelize";

import { db } from "../db.js";

import {
	SUMMARY_SQL,
	ORDER_TREND_SQL,
	ORDER_STATUS_SQL,
	RECENT_ORDERS_SQL,
	INVENTORY_ALERTS_SQL,
} from "../sql/adminDashboardQueries.js";

import {
	DASHBOARD_TIMEZONE,
	DASHBOARD_CURRENCY,
} from "../utils/dashboardDateRange.js";

// ==========================================
// 1. SQL execution helper
// ==========================================

async function select(sql, replacements = {}) {
	return db.query(sql, {
		replacements,
		type: QueryTypes.SELECT,
		logging: false,
	});
}

// ==========================================
// 2. Reporting metadata
// ==========================================

function reportingMeta(filters) {
	return {
		startDate: filters.startDate,
		endDate: filters.endDate,
		startUtc: `${filters.startUtc}Z`,
		endUtcExclusive: `${filters.endUtc}Z`,
		days: filters.days,
		timezone: filters.timezone,
		currency: filters.currency,
		dateBasis: "ORDER_CREATED_AT",
		statusBasis: "CURRENT_STATE",
		generatedAtUtc: new Date().toISOString(),
	};
}

// ==========================================
// 3. SQL replacement parameters
// ==========================================

function dateReplacements(filters) {
	return {
		startUtc: filters.startUtc,
		endUtc: filters.endUtc,
		currency: filters.currency,
	};
}

// ==========================================
// 4. Numeric normalization
// ==========================================

function numberValue(value) {
	if (value === null || value === undefined || value === "") {
		throw new Error("Missing numeric dashboard value");
	}

	const number = Number(value);

	if (!Number.isFinite(number)) {
		throw new Error("Invalid numeric dashboard value");
	}

	return number;
}

function countValue(value) {
	const number = numberValue(value);

	if (!Number.isSafeInteger(number) || number < 0) {
		throw new Error("Invalid dashboard count");
	}

	return number;
}

function nullableNumber(value) {
	return value === null ? null : numberValue(value);
}

// ==========================================
// 5. Administrator dashboard summary
// ==========================================

export async function getSummary(filters) {
	const [row] = await select(SUMMARY_SQL, dateReplacements(filters));

	if (!row) {
		throw new Error("Dashboard summary returned no result");
	}

	return {
		meta: reportingMeta(filters),

		data: {
			financial: {
				grossOrderValue: numberValue(row.GrossOrderValue),

				totalOrderValue: numberValue(row.TotalOrderValue),

				deliveredOrderValue: numberValue(row.DeliveredOrderValue),

				cancelledOrderValue: numberValue(row.CancelledOrderValue),

				recordedPaidAmount: numberValue(row.RecordedPaidAmount),

				collectedCODAmount: numberValue(row.CollectedCODAmount),

				simulatedPaidAmount: numberValue(row.SimulatedPaidAmount),

				pendingPaymentAmount: numberValue(row.PendingPaymentAmount),

				refundedAmount: numberValue(row.RefundedAmount),

				outstandingOrderValue: numberValue(row.OutstandingOrderValue),

				overpaidAmount: numberValue(row.OverpaidAmount),

				averageOrderValue: nullableNumber(row.AverageOrderValue),

				recordedPaymentRate: nullableNumber(row.RecordedPaymentRate),
			},

			orders: {
				totalOrders: countValue(row.TotalOrders),

				nonCancelledOrders: countValue(row.NonCancelledOrders),

				pendingOrders: countValue(row.PendingOrders),

				confirmedOrders: countValue(row.ConfirmedOrders),

				processingOrders: countValue(row.ProcessingOrders),

				shippedOrders: countValue(row.ShippedOrders),

				deliveredOrders: countValue(row.DeliveredOrders),

				cancelledOrders: countValue(row.CancelledOrders),

				otherOrders: countValue(row.OtherOrders),

				deliveryRate: nullableNumber(row.DeliveryRate),

				cancellationRate: nullableNumber(row.CancellationRate),
			},

			customers: {
				totalCustomers: countValue(row.TotalCustomers),

				activeCustomers: countValue(row.ActiveCustomers),

				newCustomers: countValue(row.NewCustomers),

				purchasingCustomers: countValue(row.PurchasingCustomers),

				repeatCustomers: countValue(row.RepeatCustomers),

				repeatCustomerRate: nullableNumber(row.RepeatCustomerRate),
			},

			inventory: {
				activeProducts: countValue(row.ActiveProducts),

				inStockProducts: countValue(row.InStockProducts),

				healthyStockProducts: countValue(row.HealthyStockProducts),

				lowStockProducts: countValue(row.LowStockProducts),

				outOfStockProducts: countValue(row.OutOfStockProducts),

				totalStockUnits: countValue(row.TotalStockUnits),

				retailInventoryValue: numberValue(row.RetailInventoryValue),
			},
		},
	};
}

// ==========================================
// 6. Order trend
// ==========================================

export async function getOrderTrend(filters, granularity) {
	const rows = await select(ORDER_TREND_SQL, {
		...dateReplacements(filters),

		startDate: filters.startDate,
		endDate: filters.endDate,
		granularity,
	});

	const data = rows.map((row) => ({
		periodDate: row.PeriodDate,

		totalOrders: countValue(row.TotalOrders),

		nonCancelledOrders: countValue(row.NonCancelledOrders),

		deliveredOrders: countValue(row.DeliveredOrders),

		cancelledOrders: countValue(row.CancelledOrders),

		totalOrderValue: numberValue(row.TotalOrderValue),

		deliveredOrderValue: numberValue(row.DeliveredOrderValue),
	}));

	return {
		meta: {
			...reportingMeta(filters),
			granularity,
			totalPeriods: data.length,
		},
		data,
	};
}

// ==========================================
// 7. Order status distribution
// ==========================================

export async function getOrderStatus(filters) {
	const rows = await select(ORDER_STATUS_SQL, dateReplacements(filters));

	return {
		meta: reportingMeta(filters),

		data: rows.map((row) => ({
			status: row.Status,

			orderCount: countValue(row.OrderCount),

			orderValue: numberValue(row.OrderValue),

			percentage: numberValue(row.Percentage),
		})),
	};
}

// ==========================================
// 8. Recent orders
// ==========================================

export async function getRecentOrders(filters, limit) {
	const rows = await select(RECENT_ORDERS_SQL, {
		...dateReplacements(filters),
		limit,
	});

	return {
		meta: {
			...reportingMeta(filters),
			limit,
			returnedCount: rows.length,
		},

		data: rows.map((row) => ({
			orderId: countValue(row.OrderId),

			orderNumber: row.OrderNumber,

			customerName: row.CustomerName,

			totalAmount: numberValue(row.TotalAmount),

			currency: row.Currency,

			orderStatus: row.OrderStatus,

			latestPaymentStatus: row.LatestPaymentStatus,

			paymentMethod: row.PaymentMethod,

			recordedPaidAmount: numberValue(row.RecordedPaidAmount),

			createdAtUtc: row.CreatedAtUtc,

			createdAtLocal: row.CreatedAtLocal,
		})),
	};
}

// ==========================================
// 9. Current inventory alerts
// ==========================================

export async function getInventoryAlerts(limit) {
	const rows = await select(INVENTORY_ALERTS_SQL, { limit });

	return {
		meta: {
			timezone: DASHBOARD_TIMEZONE,
			currency: DASHBOARD_CURRENCY,
			dateBasis: "CURRENT_INVENTORY",
			generatedAtUtc: new Date().toISOString(),
			limit,
			returnedCount: rows.length,
		},

		data: rows.map((row) => ({
			productId: countValue(row.ProductId),

			sku: row.SKU,

			productName: row.ProductName,

			categoryName: row.CategoryName,

			price: numberValue(row.Price),

			stock: countValue(row.Stock),

			minimumStock: countValue(row.MinimumStock),

			unitsBelowMinimum: countValue(row.UnitsBelowMinimum),

			stockStatus: row.StockStatus,

			alertPriority: row.AlertPriority,
		})),
	};
}

// ==========================================
// 10. Service exports
// ==========================================

const adminDashboardService = {
	getSummary,
	getOrderTrend,
	getOrderStatus,
	getRecentOrders,
	getInventoryAlerts,
};

export default adminDashboardService;
