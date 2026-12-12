import test from "node:test";
import assert from "node:assert/strict";

import {
	toChartNumber,
	normalizeChartDate,
	sortChartData,
	normalizeTrendData,
	aggregateTrendData,
	calculatePercentage,
	calculateOrderCompletionRate,
	getOrderStatusColor,
	buildDonutData,
	addDonutPercentages,
	hasChartData,
	hasDonutData,
	formatChartDate,
} from "../src/utils/dashboardChartData.js";

test("converts numeric SQL values", () => {
	assert.equal(toChartNumber("1500.50"), 1500.5);
	assert.equal(toChartNumber("0"), 0);
	assert.equal(toChartNumber(100), 100);
});

test("preserves missing and invalid values", () => {
	assert.equal(toChartNumber(null), null);
	assert.equal(toChartNumber(undefined), null);
	assert.equal(toChartNumber(""), null);
	assert.equal(toChartNumber("   "), null);
	assert.equal(toChartNumber("invalid"), null);
	assert.equal(toChartNumber(Infinity), null);
	assert.equal(toChartNumber(true), null);
});

test("normalizes ISO dates", () => {
	assert.equal(normalizeChartDate("2026-12-01"), "2026-12-01");

	assert.equal(normalizeChartDate("2026-12-01T00:00:00.000Z"), "2026-12-01");
});

test("rejects invalid calendar dates", () => {
	assert.equal(normalizeChartDate("2026-02-30"), null);
	assert.equal(normalizeChartDate("2026-13-01"), null);
	assert.equal(normalizeChartDate("invalid"), null);
	assert.equal(normalizeChartDate(null), null);
});

test("sorts dates without mutating input", () => {
	const input = [
		{ date: "2026-12-03" },
		{ date: "2026-12-01" },
		{ date: "2026-12-02" },
	];

	const result = sortChartData(input);

	assert.equal(result[0].date, "2026-12-01");
	assert.equal(input[0].date, "2026-12-03");
});

test("normalizes data using explicit API field mappings", () => {
	const input = [
		{
			TestDate: "2026-12-01",
			TestAmount: "1500.50",
			TestCount: "10",
		},
	];

	const result = normalizeTrendData(input, {
		dateKey: "TestDate",
		fieldMap: {
			orderValue: "TestAmount",
			orderCount: "TestCount",
		},
	});

	assert.deepEqual(result, [
		{
			date: "2026-12-01",
			orderValue: 1500.5,
			orderCount: 10,
		},
	]);
});

test("aggregates duplicate daily periods", () => {
	const input = [
		{ date: "2026-12-01", amount: 100 },
		{ date: "2026-12-01", amount: 200 },
	];

	const result = aggregateTrendData(input, {
		granularity: "daily",
		fields: ["amount"],
	});

	assert.deepEqual(result, [{ date: "2026-12-01", amount: 300 }]);
});

test("aggregates daily data into monthly totals", () => {
	const input = [
		{ date: "2026-11-30", amount: 500 },
		{ date: "2026-12-01", amount: 1000 },
		{ date: "2026-12-02", amount: 1500 },
	];

	const result = aggregateTrendData(input, {
		granularity: "monthly",
		fields: ["amount"],
	});

	assert.deepEqual(result, [
		{ date: "2026-11-01", amount: 500 },
		{ date: "2026-12-01", amount: 2500 },
	]);
});

test("does not hide missing values during aggregation", () => {
	const result = aggregateTrendData(
		[
			{ date: "2026-12-01", amount: 100 },
			{ date: "2026-12-02", amount: null },
		],
		{
			granularity: "monthly",
			fields: ["amount"],
		},
	);

	assert.equal(result[0].amount, null);
});

test("rejects unsupported granularity", () => {
	assert.throws(
		() =>
			aggregateTrendData([], {
				granularity: "yearly",
			}),
		RangeError,
	);
});

test("calculates valid percentages", () => {
	assert.equal(calculatePercentage(25, 100), 25);
	assert.equal(calculatePercentage(0, 100), 0);
	assert.equal(calculatePercentage(100, 100), 100);
});

test("rejects invalid percentage inputs", () => {
	assert.equal(calculatePercentage(10, 0), null);
	assert.equal(calculatePercentage(null, 100), null);
	assert.equal(calculatePercentage(110, 100), null);
	assert.equal(calculatePercentage(-1, 100), null);
});

test("calculates order completion rate", () => {
	assert.equal(calculateOrderCompletionRate(75, 100), 75);
});

test("resolves known and unknown status colors", () => {
	assert.equal(getOrderStatusColor("Delivered"), "#16A34A");

	assert.equal(getOrderStatusColor("Unknown"), "#64748B");
});

test("creates donut data from explicit field mappings", () => {
	const result = buildDonutData(
		[
			{ status: "Delivered", count: "75" },
			{ status: "Pending", count: 25 },
		],
		{
			nameKey: "status",
			valueKey: "count",
			colorResolver: getOrderStatusColor,
		},
	);

	assert.equal(result.length, 2);
	assert.equal(result[0].value, 75);
	assert.equal(result[0].color, "#16A34A");
});

test("rejects invalid and duplicate donut categories", () => {
	const options = {
		nameKey: "status",
		valueKey: "count",
	};

	assert.equal(
		buildDonutData([{ status: "Pending", count: -5 }], options),
		null,
	);

	assert.equal(
		buildDonutData(
			[
				{ status: "Pending", count: 5 },
				{ status: "pending", count: 3 },
			],
			options,
		),
		null,
	);
});

test("calculates donut percentages", () => {
	const result = addDonutPercentages([
		{ name: "Delivered", value: 75 },
		{ name: "Pending", value: 25 },
	]);

	assert.equal(result[0].percentage, 75);
	assert.equal(result[1].percentage, 25);
});

test("handles empty and zero-only datasets", () => {
	assert.equal(hasChartData([]), false);
	assert.equal(hasChartData([{ value: null }]), false);
	assert.equal(hasChartData([{ value: 0 }]), true);
	assert.equal(hasDonutData([{ value: 0 }]), false);
	assert.equal(hasDonutData([{ value: 10 }]), true);
});

test("formats daily and monthly chart labels", () => {
	assert.equal(formatChartDate("2026-12-01", "daily"), "Dec 1");

	assert.equal(formatChartDate("2026-12-01", "monthly"), "Dec 2026");
});
