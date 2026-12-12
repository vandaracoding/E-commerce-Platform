import test from "node:test";
import assert from "node:assert/strict";

import {
	getDashboardDateRange,
	getDashboardCurrency,
	getDashboardGranularity,
	getDashboardLimit,
	getDashboardFilters,
} from "../utils/dashboardDateRange.js";

const fixedNow = new Date("2026-12-11T18:00:00.000Z");

function expectBadRequest(fn) {
	assert.throws(fn, (error) => {
		assert.equal(error.status, 400);
		return true;
	});
}

// ==========================================
// 1. Default reporting dates
// ==========================================

test("Default range uses Cambodia business date", () => {
	const result = getDashboardDateRange({}, fixedNow);

	assert.equal(result.startDate, "2026-11-13");

	assert.equal(result.endDate, "2026-12-12");

	assert.equal(result.days, 30);

	assert.equal(result.timezone, "Asia/Phnom_Penh");
});

// ==========================================
// 2. UTC conversion
// ==========================================

test("Cambodia dates convert correctly to UTC", () => {
	const result = getDashboardDateRange({
		startDate: "2026-12-01",
		endDate: "2026-12-12",
	});

	assert.equal(result.startUtc, "2026-11-30T17:00:00.000");

	assert.equal(result.endUtc, "2026-12-12T17:00:00.000");

	assert.equal(result.days, 12);
});

// ==========================================
// 3. Single-day reporting
// ==========================================

test("Single-day reporting is supported", () => {
	const result = getDashboardDateRange({
		startDate: "2026-12-12",
		endDate: "2026-12-12",
	});

	assert.equal(result.days, 1);

	assert.equal(result.startUtc, "2026-12-11T17:00:00.000");

	assert.equal(result.endUtc, "2026-12-12T17:00:00.000");
});

// ==========================================
// 4. Leap year
// ==========================================

test("Valid leap-year date is accepted", () => {
	const result = getDashboardDateRange({
		startDate: "2024-02-29",
		endDate: "2024-02-29",
	});

	assert.equal(result.days, 1);
});

test("Invalid leap-year date is rejected", () => {
	expectBadRequest(() =>
		getDashboardDateRange({
			startDate: "2026-02-29",
			endDate: "2026-03-01",
		}),
	);
});

// ==========================================
// 5. Invalid calendar dates
// ==========================================

test("Invalid calendar date is rejected", () => {
	expectBadRequest(() =>
		getDashboardDateRange({
			startDate: "2026-02-30",
			endDate: "2026-03-01",
		}),
	);
});

test("Invalid date format is rejected", () => {
	expectBadRequest(() =>
		getDashboardDateRange({
			startDate: "01/12/2026",
			endDate: "12/12/2026",
		}),
	);
});

test("Empty date is rejected", () => {
	expectBadRequest(() =>
		getDashboardDateRange({
			startDate: "",
			endDate: "2026-12-12",
		}),
	);
});

test("Repeated date parameters are rejected", () => {
	expectBadRequest(() =>
		getDashboardDateRange({
			startDate: ["2026-12-01", "2026-12-02"],
			endDate: "2026-12-12",
		}),
	);
});

// ==========================================
// 6. Reporting range limits
// ==========================================

test("Reversed date range is rejected", () => {
	expectBadRequest(() =>
		getDashboardDateRange({
			startDate: "2026-12-12",
			endDate: "2026-12-01",
		}),
	);
});

test("366 calendar days are accepted", () => {
	const result = getDashboardDateRange({
		startDate: "2024-01-01",
		endDate: "2024-12-31",
	});

	assert.equal(result.days, 366);
});

test("More than 366 days are rejected", () => {
	expectBadRequest(() =>
		getDashboardDateRange({
			startDate: "2024-01-01",
			endDate: "2025-01-01",
		}),
	);
});

// ==========================================
// 7. Currency validation
// ==========================================

test("USD is the default currency", () => {
	assert.equal(getDashboardCurrency(), "USD");
});

test("Unsupported currency is rejected", () => {
	expectBadRequest(() => getDashboardCurrency("KHR"));
});

// ==========================================
// 8. Granularity validation
// ==========================================

test("DAY is the default granularity", () => {
	assert.equal(getDashboardGranularity(), "DAY");
});

test("MONTH granularity is supported", () => {
	assert.equal(getDashboardGranularity("MONTH"), "MONTH");
});

test("Invalid granularity is rejected", () => {
	expectBadRequest(() => getDashboardGranularity("YEAR"));
});

// ==========================================
// 9. Limit validation
// ==========================================

test("Default limit is 10", () => {
	assert.equal(getDashboardLimit(), 10);
});

test("Valid limit boundaries are accepted", () => {
	assert.equal(getDashboardLimit("1"), 1);
	assert.equal(getDashboardLimit("100"), 100);
});

test("Invalid limits are rejected", () => {
	const invalidValues = [
		"0",
		"101",
		"-1",
		"1.5",
		"abc",
		"",
		"1e2",
		["10", "20"],
	];

	for (const value of invalidValues) {
		expectBadRequest(() => getDashboardLimit(value));
	}
});

// ==========================================
// 10. Combined filters
// ==========================================

test("Combined filters include reporting currency", () => {
	const result = getDashboardFilters({
		startDate: "2026-12-01",
		endDate: "2026-12-12",
		currency: "USD",
	});

	assert.equal(result.currency, "USD");
	assert.equal(result.days, 12);
});

test("SQL injection-like date input is rejected", () => {
	expectBadRequest(() =>
		getDashboardDateRange({
			startDate: "2026-12-01' OR 1=1 --",
			endDate: "2026-12-12",
		}),
	);
});
