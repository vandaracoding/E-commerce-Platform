import test from "node:test";
import assert from "node:assert/strict";

import {
	RANKING_METRIC,
	toValidMetric,
	toValidQuantity,
	normalizeProductData,
	normalizeCategoryData,
	rankAnalyticsData,
	buildCategoryDistribution,
	prepareAnalyticsData,
} from "../src/utils/productCategoryChartData.js";

const products = [
	{
		productId: 1,
		productName: "Laptop",
		quantitySold: 10,
		orderValue: 10000,
	},
	{
		productId: 2,
		productName: "Mouse",
		quantitySold: 100,
		orderValue: 2000,
	},
	{
		productId: 3,
		productName: "Keyboard",
		quantitySold: 50,
		orderValue: 2500,
	},
];

const categories = [
	{
		categoryId: 1,
		categoryName: "Computers",
		quantitySold: 10,
		orderValue: 10000,
	},
	{
		categoryId: 2,
		categoryName: "Accessories",
		quantitySold: 150,
		orderValue: 4500,
	},
];

test("accepts valid numeric metrics", () => {
	assert.equal(toValidMetric("125.50"), 125.5);
	assert.equal(toValidMetric(0), 0);
});

test("rejects invalid metrics", () => {
	for (const value of [
		null,
		undefined,
		"",
		" ",
		true,
		false,
		-1,
		Infinity,
		"invalid",
		[],
	]) {
		assert.equal(toValidMetric(value), null);
	}
});

test("validates integer quantities", () => {
	assert.equal(toValidQuantity("10"), 10);
	assert.equal(toValidQuantity(1.5), null);
});

test("normalizes product data", () => {
	const result = normalizeProductData(products);

	assert.equal(result.length, 3);
	assert.equal(result[0].id, "1");
	assert.equal(result[0].name, "Laptop");
});

test("normalizes category data", () => {
	const result = normalizeCategoryData(categories);

	assert.equal(result.length, 2);
	assert.equal(result[0].name, "Computers");
});

test("rejects duplicate product IDs", () => {
	assert.throws(
		() => normalizeProductData([products[0], products[0]]),
		/Duplicate analytics ID/,
	);
});

test("rejects missing product IDs", () => {
	assert.throws(
		() =>
			normalizeProductData([
				{
					productName: "Laptop",
					quantitySold: 10,
				},
			]),
		/Missing required productId/,
	);
});

test("preserves products with identical names", () => {
	const result = normalizeProductData([
		products[0],
		{
			...products[0],
			productId: 4,
		},
	]);

	assert.equal(result.length, 2);
});

test("ranks products by quantity", () => {
	const result = rankAnalyticsData(
		normalizeProductData(products),
		RANKING_METRIC.QUANTITY,
		5,
	);

	assert.deepEqual(
		result.map((item) => item.name),
		["Mouse", "Keyboard", "Laptop"],
	);
});

test("ranks products by order value", () => {
	const result = rankAnalyticsData(
		normalizeProductData(products),
		RANKING_METRIC.ORDER_VALUE,
		5,
	);

	assert.deepEqual(
		result.map((item) => item.name),
		["Laptop", "Keyboard", "Mouse"],
	);
});

test("respects the ranking limit", () => {
	const rows = Array.from({ length: 25 }, (_, index) => ({
		productId: index + 1,
		productName: `Product ${index + 1}`,
		quantitySold: index + 1,
		orderValue: index * 10,
	}));

	const result = rankAnalyticsData(
		normalizeProductData(rows),
		RANKING_METRIC.QUANTITY,
		20,
	);

	assert.equal(result.length, 20);
	assert.equal(result[0].value, 25);
});

test("rejects unsupported ranking metrics", () => {
	assert.throws(
		() => rankAnalyticsData([], "revenue", 5),
		/Unsupported ranking metric/,
	);
});

test("rejects unsupported ranking limits", () => {
	assert.throws(
		() => rankAnalyticsData([], "quantitySold", 7),
		/Unsupported ranking limit/,
	);
});

test("does not mutate original data", () => {
	const rows = normalizeProductData(products);
	const original = structuredClone(rows);

	rankAnalyticsData(rows, RANKING_METRIC.QUANTITY, 5);

	assert.deepEqual(rows, original);
});

test("builds category distribution", () => {
	const result = buildCategoryDistribution(normalizeCategoryData(categories));

	assert.equal(result.length, 2);

	assert.equal(
		result.reduce((sum, item) => sum + item.value, 0),
		14500,
	);
});

test("category percentages reconcile to 100", () => {
	const result = buildCategoryDistribution(normalizeCategoryData(categories));

	const total = result.reduce((sum, item) => sum + item.percentage, 0);

	assert.ok(Math.abs(total - 100) < 0.000001);
});

test("handles empty datasets", () => {
	assert.deepEqual(normalizeProductData([]), []);
	assert.deepEqual(buildCategoryDistribution([]), []);
});

test("captures analytics validation errors", () => {
	const result = prepareAnalyticsData(() => {
		throw new Error("Invalid analytics data");
	});

	assert.deepEqual(result.data, []);
	assert.equal(result.error, "Invalid analytics data");
});
