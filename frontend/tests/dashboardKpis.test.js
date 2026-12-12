import test from "node:test";
import assert from "node:assert/strict";

import {
	toMetricNumber,
	formatCurrency,
	formatNumber,
	formatPercentage,
	calculatePercentage,
	formatMetric,
	formatLastUpdated,
} from "../src/utils/dashboardFormatters.js";

import { normalizeDashboardSummary } from "../src/utils/dashboardMetrics.js";

import { KPI_SECTIONS } from "../src/constants/dashboardKpis.js";

// Formatting tests

test("converts numeric strings", () => {
	assert.equal(toMetricNumber("1250.50"), 1250.5);
});

test("preserves genuine zero values", () => {
	assert.equal(toMetricNumber(0), 0);
});

test("rejects missing and invalid numeric values", () => {
	for (const value of [
		null,
		undefined,
		"",
		" ",
		"invalid",
		true,
		Infinity,
		NaN,
		[],
	]) {
		assert.equal(toMetricNumber(value), null);
	}
});

test("formats USD currency", () => {
	assert.equal(formatCurrency(125430.5), "$125,430.50");
});

test("formats zero currency", () => {
	assert.equal(formatCurrency(0), "$0.00");
});

test("formats negative currency", () => {
	assert.equal(formatCurrency(-1250), "-$1,250.00");
});

test("formats missing currency as unavailable", () => {
	assert.equal(formatCurrency(null), "—");
});

test("formats integer counts", () => {
	assert.equal(formatNumber(12560), "12,560");
});

test("formats percentages", () => {
	assert.equal(formatPercentage(85.456), "85.5%");
});

test("calculates delivery percentage", () => {
	assert.equal(calculatePercentage(75, 100), 75);
});

test("handles zero percentage denominator", () => {
	assert.equal(calculatePercentage(0, 0), null);
});

test("handles missing percentage numerator", () => {
	assert.equal(calculatePercentage(null, 100), null);
});

test("formats metrics according to configured type", () => {
	assert.equal(formatMetric(1500, "currency"), "$1,500.00");
	assert.equal(formatMetric(1500, "number"), "1,500");
	assert.equal(formatMetric(50, "percentage"), "50.0%");
});

test("handles missing refresh timestamp", () => {
	assert.equal(formatLastUpdated(null), "—");
});

// API normalization tests

test("normalizes financial metrics", () => {
	const result = normalizeDashboardSummary({
		data: {
			financial: {
				totalOrderValue: "12500.50",
				deliveredOrderValue: 10000,
			},
		},
	});

	assert.equal(result.financial.totalOrderValue, 12500.5);

	assert.equal(result.financial.deliveredOrderValue, 10000);
});

test("normalizes order counts", () => {
	const result = normalizeDashboardSummary({
		data: {
			orders: {
				totalOrders: 100,
				deliveredOrders: 75,
				cancelledOrders: 10,
			},
		},
	});

	assert.equal(result.orders.totalOrders, 100);
	assert.equal(result.orders.deliveredOrders, 75);
	assert.equal(result.orders.deliveryRate, 75);
	assert.equal(result.orders.cancellationRate, 10);
});

test("preserves API supplied percentage", () => {
	const result = normalizeDashboardSummary({
		data: {
			orders: {
				totalOrders: 100,
				deliveredOrders: 75,
				deliveryRate: 80,
			},
		},
	});

	assert.equal(result.orders.deliveryRate, 80);
});

test("normalizes customer metrics", () => {
	const result = normalizeDashboardSummary({
		data: {
			customers: {
				totalCustomers: 500,
				newCustomers: 25,
			},
		},
	});

	assert.equal(result.customers.totalCustomers, 500);
	assert.equal(result.customers.newCustomers, 25);
});

test("normalizes inventory metrics", () => {
	const result = normalizeDashboardSummary({
		data: {
			inventory: {
				activeProducts: 150,
				lowStockProducts: 10,
				outOfStockProducts: 5,
			},
		},
	});

	assert.equal(result.inventory.activeProducts, 150);
	assert.equal(result.inventory.lowStockProducts, 10);
	assert.equal(result.inventory.outOfStockProducts, 5);
});

test("preserves zero inventory values", () => {
	const result = normalizeDashboardSummary({
		data: {
			inventory: {
				outOfStockProducts: 0,
			},
		},
	});

	assert.equal(result.inventory.outOfStockProducts, 0);
});

test("missing metrics remain unavailable", () => {
	const result = normalizeDashboardSummary(null);

	assert.equal(result.financial.totalOrderValue, null);
	assert.equal(result.orders.totalOrders, null);
	assert.equal(result.customers.newCustomers, null);
	assert.equal(result.inventory.activeProducts, null);
});

// Configuration tests

test("dashboard contains four KPI sections", () => {
	assert.equal(KPI_SECTIONS.length, 4);
});

test("KPI keys are unique within each section", () => {
	for (const section of KPI_SECTIONS) {
		const keys = section.metrics.map((metric) => metric.key);

		assert.equal(new Set(keys).size, keys.length);
	}
});

test("every configured KPI has a normalized property", () => {
	const normalized = normalizeDashboardSummary(null);

	for (const section of KPI_SECTIONS) {
		for (const metric of section.metrics) {
			assert.ok(
				Object.hasOwn(normalized[section.id], metric.key),
				`Missing mapping: ${section.id}.${metric.key}`,
			);
		}
	}
});
