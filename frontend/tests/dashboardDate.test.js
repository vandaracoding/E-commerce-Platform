import test from "node:test";

import assert from "node:assert/strict";

import {
	getBusinessToday,
	parseDateOnly,
	addDays,
	getInclusiveDays,
	getPresetRange,
	validateDashboardFilters,
} from "../src/utils/dashboardDate.js";

import {
	DASHBOARD_PRESETS,
	DASHBOARD_DEFAULTS,
} from "../src/constants/dashboard.js";

const TODAY = "2026-12-12";

test("Business date uses Cambodia timezone", () => {
	const utcDate = new Date("2026-12-11T18:30:00.000Z");

	assert.equal(getBusinessToday(utcDate), "2026-12-12");
});

test("Valid date is accepted", () => {
	assert.ok(parseDateOnly("2026-12-12"));
});

test("Invalid calendar date is rejected", () => {
	assert.equal(parseDateOnly("2026-02-30"), null);
});

test("Invalid date format is rejected", () => {
	assert.equal(parseDateOnly("12/12/2026"), null);
});

test("Leap year date is accepted", () => {
	assert.ok(parseDateOnly("2024-02-29"));
});

test("Non-leap year date is rejected", () => {
	assert.equal(parseDateOnly("2026-02-29"), null);
});

test("Date arithmetic crosses year boundary", () => {
	assert.equal(addDays("2026-01-01", -1), "2025-12-31");
});

test("Same-day date range contains one day", () => {
	assert.equal(getInclusiveDays(TODAY, TODAY), 1);
});

test("Today preset is correct", () => {
	assert.deepEqual(getPresetRange(DASHBOARD_PRESETS.TODAY, TODAY), {
		startDate: TODAY,
		endDate: TODAY,
	});
});

test("Last 7 days preset is correct", () => {
	assert.deepEqual(getPresetRange(DASHBOARD_PRESETS.LAST_7_DAYS, TODAY), {
		startDate: "2026-12-06",
		endDate: TODAY,
	});
});

test("Last 30 days preset is correct", () => {
	assert.deepEqual(getPresetRange(DASHBOARD_PRESETS.LAST_30_DAYS, TODAY), {
		startDate: "2026-11-13",
		endDate: TODAY,
	});
});

test("Current month preset is correct", () => {
	assert.deepEqual(getPresetRange(DASHBOARD_PRESETS.THIS_MONTH, TODAY), {
		startDate: "2026-12-01",
		endDate: TODAY,
	});
});

test("Previous month preset is correct", () => {
	assert.deepEqual(getPresetRange(DASHBOARD_PRESETS.LAST_MONTH, TODAY), {
		startDate: "2026-11-01",
		endDate: "2026-11-30",
	});
});

test("Previous month crosses year boundary", () => {
	assert.deepEqual(getPresetRange(DASHBOARD_PRESETS.LAST_MONTH, "2026-01-15"), {
		startDate: "2025-12-01",
		endDate: "2025-12-31",
	});
});

test("Valid dashboard filters are accepted", () => {
	const result = validateDashboardFilters({
		startDate: "2026-12-01",
		endDate: TODAY,
		granularity: "DAY",
	});

	assert.equal(result.valid, true);
});

test("Reversed date range is rejected", () => {
	const result = validateDashboardFilters({
		startDate: TODAY,
		endDate: "2026-12-01",
		granularity: "DAY",
	});

	assert.equal(result.valid, false);
	assert.ok(result.errors.endDate);
});

test("Maximum allowed date range is accepted", () => {
	const startDate = "2025-01-01";

	const result = validateDashboardFilters({
		startDate,
		endDate: addDays(startDate, DASHBOARD_DEFAULTS.MAX_RANGE_DAYS - 1),
		granularity: "MONTH",
	});

	assert.equal(result.valid, true);
});

test("Excessive date range is rejected", () => {
	const startDate = "2025-01-01";

	const result = validateDashboardFilters({
		startDate,
		endDate: addDays(startDate, DASHBOARD_DEFAULTS.MAX_RANGE_DAYS),
		granularity: "MONTH",
	});

	assert.equal(result.valid, false);
});

test("Invalid granularity is rejected", () => {
	const result = validateDashboardFilters({
		startDate: "2026-12-01",
		endDate: TODAY,
		granularity: "YEAR",
	});

	assert.equal(result.valid, false);
	assert.ok(result.errors.granularity);
});

test("Empty dates are rejected", () => {
	const result = validateDashboardFilters({
		startDate: "",
		endDate: "",
		granularity: "DAY",
	});

	assert.equal(result.valid, false);
	assert.ok(result.errors.startDate);
	assert.ok(result.errors.endDate);
});
