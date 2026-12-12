import test from "node:test";
import assert from "node:assert/strict";

import {
	formatChartCurrency,
	formatCompactCurrency,
	formatChartInteger,
	formatCompactNumber,
	formatChartPercentage,
} from "../src/utils/dashboardChartFormatters.js";

test("formats USD currency", () => {
	assert.equal(formatChartCurrency(2500.5), "$2,500.50");
});

test("formats numeric currency strings", () => {
	assert.equal(formatChartCurrency("1500.25"), "$1,500.25");
});

test("formats zero currency", () => {
	assert.equal(formatChartCurrency(0), "$0.00");
});

test("formats negative currency", () => {
	assert.equal(formatChartCurrency(-100), "-$100.00");
});

test("formats compact currency", () => {
	assert.equal(formatCompactCurrency(1500), "$1.5K");

	assert.equal(formatCompactCurrency(1500000), "$1.5M");
});

test("formats integer counts", () => {
	assert.equal(formatChartInteger(12500), "12,500");
});

test("formats compact counts", () => {
	assert.equal(formatCompactNumber(1500), "1.5K");
});

test("formats percentages", () => {
	assert.equal(formatChartPercentage(69.565), "69.6%");
});

test("preserves zero percentages", () => {
	assert.equal(formatChartPercentage(0), "0.0%");
});

test("preserves missing values", () => {
	assert.equal(formatChartCurrency(null), "—");
	assert.equal(formatChartInteger(null), "—");
	assert.equal(formatChartPercentage(null), "—");
	assert.equal(formatCompactCurrency(null), "—");
	assert.equal(formatCompactNumber(null), "—");
});

test("handles invalid numeric values", () => {
	assert.equal(formatChartCurrency("invalid"), "—");

	assert.equal(formatChartInteger(Infinity), "—");
});
