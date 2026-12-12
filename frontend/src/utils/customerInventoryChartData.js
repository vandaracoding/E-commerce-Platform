import { toChartNumber } from "./dashboardChartData.js";

export const CUSTOMER_COLORS = Object.freeze({
	newCustomers: "#0EA5E9",
	activeCustomers: "#6366F1",
	returningCustomers: "#8B5CF6",
	totalCustomers: "#64748B",
});

export const INVENTORY_COLORS = Object.freeze({
	activeProducts: "#6366F1",
	inStockProducts: "#0EA5E9",
	healthyStockProducts: "#16A34A",
	lowStockProducts: "#F59E0B",
	outOfStockProducts: "#EF4444",
});

export function toValidCount(value) {
	const number = toChartNumber(value);

	if (number === null || !Number.isSafeInteger(number) || number < 0) {
		return null;
	}

	return number;
}

function createMetric(name, value, color) {
	return {
		name,
		value,
		color,
	};
}

export function buildCustomerActivityData(summary = {}) {
	const source = summary ?? {};

	return [
		createMetric(
			"New customers",
			toValidCount(source.newCustomers),
			CUSTOMER_COLORS.newCustomers,
		),
		createMetric(
			"Active customers",
			toValidCount(source.activeCustomers),
			CUSTOMER_COLORS.activeCustomers,
		),
		createMetric(
			"Returning customers",
			toValidCount(source.returningCustomers),
			CUSTOMER_COLORS.returningCustomers,
		),
		createMetric(
			"Total customers",
			toValidCount(source.totalCustomers),
			CUSTOMER_COLORS.totalCustomers,
		),
	].filter((item) => item.value !== null);
}

export function validateInventorySummary(summary = {}) {
	const source = summary ?? {};

	const counts = {
		activeProducts: toValidCount(source.activeProducts),

		inStockProducts: toValidCount(source.inStockProducts),

		lowStockProducts: toValidCount(source.lowStockProducts),

		outOfStockProducts: toValidCount(source.outOfStockProducts),
	};

	const missingFields = Object.keys(counts).filter(
		(key) => counts[key] === null,
	);

	if (missingFields.length > 0) {
		return {
			valid: false,
			reason: "missing",
			message: "Required inventory counts are unavailable.",
			missingFields,
			counts,
		};
	}

	const {
		activeProducts,
		inStockProducts,
		lowStockProducts,
		outOfStockProducts,
	} = counts;

	if (lowStockProducts > inStockProducts) {
		return {
			valid: false,
			reason: "inconsistent",
			message: "Low-stock products exceed in-stock products.",
			counts,
		};
	}

	if (activeProducts !== inStockProducts + outOfStockProducts) {
		return {
			valid: false,
			reason: "inconsistent",
			message:
				"Inventory classifications do not reconcile with active products.",
			counts,
		};
	}

	return {
		valid: true,
		reason: null,
		message: null,
		counts: {
			...counts,
			healthyStockProducts: inStockProducts - lowStockProducts,
		},
	};
}

export function buildInventoryHealthData(summary = {}) {
	const result = validateInventorySummary(summary);

	if (!result.valid) {
		return {
			...result,
			data: [],
		};
	}

	const { counts } = result;

	const data = [
		createMetric(
			"Healthy stock",
			counts.healthyStockProducts,
			INVENTORY_COLORS.healthyStockProducts,
		),
		createMetric(
			"Low stock",
			counts.lowStockProducts,
			INVENTORY_COLORS.lowStockProducts,
		),
		createMetric(
			"Out of stock",
			counts.outOfStockProducts,
			INVENTORY_COLORS.outOfStockProducts,
		),
	];

	return {
		...result,
		data,
	};
}

export function buildInventoryStockData(summary = {}) {
	const result = validateInventorySummary(summary);

	if (!result.valid) {
		return {
			...result,
			data: [],
		};
	}

	const { counts } = result;

	const data = [
		createMetric(
			"Active products",
			counts.activeProducts,
			INVENTORY_COLORS.activeProducts,
		),
		createMetric(
			"In-stock products",
			counts.inStockProducts,
			INVENTORY_COLORS.inStockProducts,
		),
		createMetric(
			"Healthy-stock products",
			counts.healthyStockProducts,
			INVENTORY_COLORS.healthyStockProducts,
		),
		createMetric(
			"Low-stock products",
			counts.lowStockProducts,
			INVENTORY_COLORS.lowStockProducts,
		),
		createMetric(
			"Out-of-stock products",
			counts.outOfStockProducts,
			INVENTORY_COLORS.outOfStockProducts,
		),
	];

	return {
		...result,
		data,
	};
}

export function calculateInventoryHealthRate(summary = {}) {
	const result = validateInventorySummary(summary);

	if (!result.valid || result.counts.activeProducts === 0) {
		return null;
	}

	return (
		(result.counts.healthyStockProducts / result.counts.activeProducts) * 100
	);
}
