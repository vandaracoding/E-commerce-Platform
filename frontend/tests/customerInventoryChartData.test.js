import test from "node:test";
import assert from "node:assert/strict";

import {
	toValidCount,
	buildCustomerActivityData,
	validateInventorySummary,
	buildInventoryHealthData,
	buildInventoryStockData,
	calculateInventoryHealthRate,
} from "../src/utils/customerInventoryChartData.js";

const inventoryFixture = {
	activeProducts: 240,
	inStockProducts: 215,
	lowStockProducts: 35,
	outOfStockProducts: 25,
};

test("accepts valid integer counts", () => {
	assert.equal(toValidCount(100), 100);
	assert.equal(toValidCount("100"), 100);
	assert.equal(toValidCount(0), 0);
});

test("rejects invalid counts", () => {
	assert.equal(toValidCount(-1), null);
	assert.equal(toValidCount(1.5), null);
	assert.equal(toValidCount(null), null);
	assert.equal(toValidCount("invalid"), null);
	assert.equal(toValidCount(Infinity), null);
});

test("builds customer activity data", () => {
	const result = buildCustomerActivityData({
		newCustomers: 128,
		activeCustomers: 356,
		returningCustomers: 228,
		totalCustomers: 520,
	});

	assert.equal(result.length, 4);
	assert.equal(result[0].value, 128);
});

test("omits unsupported customer metrics", () => {
	const result = buildCustomerActivityData({
		newCustomers: 128,
		activeCustomers: 356,
	});

	assert.equal(result.length, 2);

	assert.equal(
		result.some((item) => item.name === "Returning customers"),
		false,
	);
});

test("preserves zero customer counts", () => {
	const result = buildCustomerActivityData({
		newCustomers: 0,
	});

	assert.equal(result.length, 1);
	assert.equal(result[0].value, 0);
});

test("handles missing customer summary", () => {
	assert.deepEqual(buildCustomerActivityData(null), []);
});

test("validates consistent inventory counts", () => {
	const result = validateInventorySummary(inventoryFixture);

	assert.equal(result.valid, true);
});

test("calculates healthy-stock products", () => {
	const result = validateInventorySummary(inventoryFixture);

	assert.equal(result.counts.healthyStockProducts, 180);
});

test("rejects missing inventory counts", () => {
	const result = validateInventorySummary({
		activeProducts: 240,
	});

	assert.equal(result.valid, false);
	assert.equal(result.reason, "missing");
});

test("rejects excessive low-stock counts", () => {
	const result = validateInventorySummary({
		...inventoryFixture,
		lowStockProducts: 300,
	});

	assert.equal(result.valid, false);
	assert.equal(result.reason, "inconsistent");
});

test("rejects unreconciled inventory counts", () => {
	const result = validateInventorySummary({
		...inventoryFixture,
		activeProducts: 250,
	});

	assert.equal(result.valid, false);
	assert.equal(result.reason, "inconsistent");
});

test("builds mutually exclusive health categories", () => {
	const result = buildInventoryHealthData(inventoryFixture);

	assert.equal(result.data.length, 3);

	assert.deepEqual(
		result.data.map((item) => item.value),
		[180, 35, 25],
	);
});

test("reconciles health categories to active products", () => {
	const result = buildInventoryHealthData(inventoryFixture);

	const total = result.data.reduce((sum, item) => sum + item.value, 0);

	assert.equal(total, 240);
});

test("builds inventory stock comparison data", () => {
	const result = buildInventoryStockData(inventoryFixture);

	assert.equal(result.data.length, 5);

	assert.deepEqual(
		result.data.map((item) => item.value),
		[240, 215, 180, 35, 25],
	);
});

test("calculates inventory health rate", () => {
	assert.equal(calculateInventoryHealthRate(inventoryFixture), 75);
});

test("handles zero active inventory", () => {
	const summary = {
		activeProducts: 0,
		inStockProducts: 0,
		lowStockProducts: 0,
		outOfStockProducts: 0,
	};

	assert.equal(validateInventorySummary(summary).valid, true);

	assert.equal(calculateInventoryHealthRate(summary), null);
});

test("handles invalid inventory health rate", () => {
	assert.equal(calculateInventoryHealthRate(null), null);
});

test("does not generate stock data for invalid counts", () => {
	const result = buildInventoryStockData({
		...inventoryFixture,
		lowStockProducts: -5,
	});

	assert.equal(result.valid, false);
	assert.deepEqual(result.data, []);
});
