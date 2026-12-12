import { toMetricNumber, calculatePercentage } from "./dashboardFormatters.js";

/**
 * Read a numeric property without converting
 * unavailable values into zero.
 */
function readMetric(source, key) {
	return toMetricNumber(source?.[key]);
}

/**
 * Prefer an API-calculated percentage.
 * Otherwise calculate from compatible counts.
 */
function readRate(source, key, numerator, denominator) {
	const suppliedRate = readMetric(source, key);

	return suppliedRate ?? calculatePercentage(numerator, denominator);
}

/**
 * Convert the dashboard summary API response
 * into a consistent frontend metric structure.
 */
export function normalizeDashboardSummary(response) {
	const summary = response?.data ?? {};

	const financial = summary.financial ?? {};
	const orders = summary.orders ?? {};
	const customers = summary.customers ?? {};
	const inventory = summary.inventory ?? {};

	const totalOrders = readMetric(orders, "totalOrders");

	const deliveredOrders = readMetric(orders, "deliveredOrders");

	const cancelledOrders = readMetric(orders, "cancelledOrders");

	return {
		financial: {
			grossOrderValue: readMetric(financial, "grossOrderValue"),

			totalOrderValue: readMetric(financial, "totalOrderValue"),

			deliveredOrderValue: readMetric(financial, "deliveredOrderValue"),

			recordedPaidAmount: readMetric(financial, "recordedPaidAmount"),

			collectedCODAmount: readMetric(financial, "collectedCODAmount"),

			pendingAmount: readMetric(financial, "pendingAmount"),

			averageOrderValue: readMetric(financial, "averageOrderValue"),
		},

		orders: {
			totalOrders,

			pendingOrders: readMetric(orders, "pendingOrders"),

			processingOrders: readMetric(orders, "processingOrders"),

			shippedOrders: readMetric(orders, "shippedOrders"),

			deliveredOrders,

			cancelledOrders,

			deliveryRate: readRate(
				orders,
				"deliveryRate",
				deliveredOrders,
				totalOrders,
			),

			cancellationRate: readRate(
				orders,
				"cancellationRate",
				cancelledOrders,
				totalOrders,
			),
		},

		customers: {
			totalCustomers: readMetric(customers, "totalCustomers"),

			newCustomers: readMetric(customers, "newCustomers"),

			activeCustomers: readMetric(customers, "activeCustomers"),

			returningCustomers: readMetric(customers, "returningCustomers"),
		},

		inventory: {
			activeProducts: readMetric(inventory, "activeProducts"),

			inStockProducts: readMetric(inventory, "inStockProducts"),

			lowStockProducts: readMetric(inventory, "lowStockProducts"),

			outOfStockProducts: readMetric(inventory, "outOfStockProducts"),

			totalStockUnits: readMetric(inventory, "totalStockUnits"),
		},
	};
}

export default normalizeDashboardSummary;
