const DAY_MS = 24 * 60 * 60 * 1000;
const OFFSET_MS = 7 * 60 * 60 * 1000;

export const DASHBOARD_TIMEZONE = "Asia/Phnom_Penh";
export const DASHBOARD_CURRENCY = "USD";
export const MAX_RANGE_DAYS = 366;

function badRequest(message) {
	throw Object.assign(new Error(message), {
		status: 400,
	});
}

// ==========================================
// 1. Strict calendar date validation
// ==========================================

function parseDate(value, field) {
	if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
		badRequest(`${field} must use YYYY-MM-DD`);
	}

	const timestamp = Date.parse(`${value}T00:00:00.000Z`);

	if (
		!Number.isFinite(timestamp) ||
		new Date(timestamp).toISOString().slice(0, 10) !== value
	) {
		badRequest(`${field} is not a valid date`);
	}

	// Keep UTC conversion within SQL Server date limits.
	if (value < "0002-01-01" || value > "9999-12-30") {
		badRequest(`${field} is outside the supported range`);
	}

	return timestamp;
}

function dateString(timestamp) {
	return new Date(timestamp).toISOString().slice(0, 10);
}

function sqlDateTime(timestamp) {
	return new Date(timestamp).toISOString().slice(0, 23);
}

// ==========================================
// 2. Cambodia business date range
// ==========================================

export function getDashboardDateRange(query = {}, now = new Date()) {
	const today = dateString(now.getTime() + OFFSET_MS);

	const todayTimestamp = parseDate(today, "today");

	const defaultStartDate = dateString(todayTimestamp - 29 * DAY_MS);

	const startDate = query.startDate ?? defaultStartDate;

	const endDate = query.endDate ?? today;

	const startTimestamp = parseDate(startDate, "startDate");

	const endTimestamp = parseDate(endDate, "endDate");

	if (startTimestamp > endTimestamp) {
		badRequest("startDate must not be later than endDate");
	}

	const days = (endTimestamp - startTimestamp) / DAY_MS + 1;

	if (days > MAX_RANGE_DAYS) {
		badRequest(`Date range must not exceed ${MAX_RANGE_DAYS} days`);
	}

	return {
		startDate,
		endDate,

		startUtc: sqlDateTime(startTimestamp - OFFSET_MS),

		endUtc: sqlDateTime(endTimestamp + DAY_MS - OFFSET_MS),

		days,
		timezone: DASHBOARD_TIMEZONE,
	};
}

// ==========================================
// 3. Currency validation
// ==========================================

export function getDashboardCurrency(value) {
	const currency = value ?? DASHBOARD_CURRENCY;

	if (currency !== DASHBOARD_CURRENCY) {
		badRequest("Only USD reporting is supported");
	}

	return currency;
}

// ==========================================
// 4. Chart granularity validation
// ==========================================

export function getDashboardGranularity(value) {
	const granularity = value ?? "DAY";

	if (
		typeof granularity !== "string" ||
		!["DAY", "MONTH"].includes(granularity)
	) {
		badRequest("granularity must be DAY or MONTH");
	}

	return granularity;
}

// ==========================================
// 5. Result limit validation
// ==========================================

export function getDashboardLimit(value) {
	const raw = value ?? "10";

	if (typeof raw !== "string" || !/^\d{1,3}$/.test(raw)) {
		badRequest("limit must be an integer from 1 to 100");
	}

	const limit = Number(raw);

	if (limit < 1 || limit > 100) {
		badRequest("limit must be an integer from 1 to 100");
	}

	return limit;
}

// ==========================================
// 6. Combined reporting filters
// ==========================================

export function getDashboardFilters(query = {}) {
	return {
		...getDashboardDateRange(query),
		currency: getDashboardCurrency(query.currency),
	};
}
