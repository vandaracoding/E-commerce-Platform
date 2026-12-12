import {
	CHART_GRANULARITY,
	CHART_PALETTE,
	ORDER_STATUS_COLORS,
} from "../constants/dashboardCharts.js";

/**
 * Convert SQL Server numeric values to finite numbers.
 * Missing or invalid values remain null.
 */
export function toChartNumber(value) {
	if (
		value === null ||
		value === undefined ||
		(typeof value === "string" && value.trim() === "")
	) {
		return null;
	}

	if (typeof value !== "number" && typeof value !== "string") {
		return null;
	}

	const number = Number(value);

	return Number.isFinite(number) ? number : null;
}

/**
 * Normalize an ISO reporting date without converting
 * the calendar date into the browser's local timezone.
 */
export function normalizeChartDate(value) {
	if (typeof value !== "string") {
		return null;
	}

	const match = value.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T)/);

	if (!match) {
		return null;
	}

	const date = `${match[1]}-${match[2]}-${match[3]}`;
	const parsed = new Date(`${date}T00:00:00.000Z`);

	if (Number.isNaN(parsed.getTime())) {
		return null;
	}

	if (parsed.toISOString().slice(0, 10) !== date) {
		return null;
	}

	return date;
}

/**
 * Return a chronologically sorted copy.
 * Does not mutate the original array.
 */
export function sortChartData(data = [], dateKey = "date") {
	if (!Array.isArray(data)) {
		return [];
	}

	return [...data].sort((a, b) =>
		String(a[dateKey]).localeCompare(String(b[dateKey])),
	);
}

/**
 * Map an existing API response to a chart dataset.
 *
 * fieldMap format:
 * {
 *     chartProperty: apiProperty
 * }
 *
 * No API field names are assumed.
 */
export function normalizeTrendData(rows, { dateKey, fieldMap }) {
	if (!Array.isArray(rows)) {
		return [];
	}

	const result = [];

	for (const row of rows) {
		if (!row || typeof row !== "object") {
			continue;
		}

		const date = normalizeChartDate(row[dateKey]);

		if (!date) {
			continue;
		}

		const item = { date };

		for (const [target, source] of Object.entries(fieldMap)) {
			item[target] = toChartNumber(row[source]);
		}

		result.push(item);
	}

	return sortChartData(result);
}

/**
 * Aggregate additive metrics by day or month.
 *
 * Only include additive fields such as order count,
 * order value or new customer registrations.
 *
 * Do not use for inventory snapshots, percentages
 * or unique customer counts.
 */
export function aggregateTrendData(
	rows,
	{ granularity = CHART_GRANULARITY.DAILY, fields = [] } = {},
) {
	if (!Array.isArray(rows)) {
		return [];
	}

	if (!Object.values(CHART_GRANULARITY).includes(granularity)) {
		throw new RangeError("Unsupported chart granularity");
	}

	const groups = new Map();

	for (const row of rows) {
		const date = normalizeChartDate(row?.date);

		if (!date) {
			continue;
		}

		const period =
			granularity === CHART_GRANULARITY.MONTHLY
				? `${date.slice(0, 7)}-01`
				: date;

		if (!groups.has(period)) {
			const initial = { date: period };

			for (const field of fields) {
				initial[field] = 0;
			}

			groups.set(period, {
				item: initial,
				missingFields: new Set(),
			});
		}

		const group = groups.get(period);

		for (const field of fields) {
			const value = toChartNumber(row[field]);

			if (value === null) {
				group.missingFields.add(field);
			} else {
				group.item[field] += value;
			}
		}
	}

	const result = Array.from(groups.values()).map(({ item, missingFields }) => {
		for (const field of missingFields) {
			item[field] = null;
		}

		return item;
	});

	return sortChartData(result);
}

/**
 * Calculate a percentage.
 * Return null when the denominator is zero
 * or when the supplied values are invalid.
 */
export function calculatePercentage(numerator, denominator) {
	const part = toChartNumber(numerator);
	const total = toChartNumber(denominator);

	if (
		part === null ||
		total === null ||
		total <= 0 ||
		part < 0 ||
		part > total
	) {
		return null;
	}

	return (part / total) * 100;
}

/**
 * Calculate order completion rate.
 * The caller must supply the verified eligible order count.
 */
export function calculateOrderCompletionRate(deliveredOrders, eligibleOrders) {
	return calculatePercentage(deliveredOrders, eligibleOrders);
}

/**
 * Normalize status names for color matching.
 */
export function normalizeStatus(value) {
	if (typeof value !== "string") {
		return "";
	}

	return value.trim().toLowerCase();
}

/**
 * Resolve a known status color.
 * Unknown statuses use a neutral color.
 */
export function getOrderStatusColor(status) {
	const key = normalizeStatus(status);

	return Object.hasOwn(ORDER_STATUS_COLORS, key)
		? ORDER_STATUS_COLORS[key]
		: ORDER_STATUS_COLORS.other;
}

/**
 * Prepare non-negative, mutually exclusive categories
 * for a donut chart.
 *
 * Returns null if any supplied row is invalid.
 */
export function buildDonutData(rows, { nameKey, valueKey, colorResolver }) {
	if (!Array.isArray(rows)) {
		return [];
	}

	const result = [];
	const names = new Set();

	for (const [index, row] of rows.entries()) {
		const name = String(row?.[nameKey] ?? "").trim();
		const value = toChartNumber(row?.[valueKey]);

		if (!name || value === null || value < 0) {
			return null;
		}

		const normalizedName = name.toLowerCase();

		if (names.has(normalizedName)) {
			return null;
		}

		names.add(normalizedName);

		const color =
			typeof colorResolver === "function"
				? colorResolver(name, index)
				: CHART_PALETTE[index % CHART_PALETTE.length];

		result.push({
			name,
			value,
			color,
		});
	}

	return result;
}

/**
 * Add percentages to an existing donut dataset.
 */
export function addDonutPercentages(data = []) {
	if (!Array.isArray(data)) {
		return null;
	}

	if (
		data.some(
			(item) => toChartNumber(item.value) === null || Number(item.value) < 0,
		)
	) {
		return null;
	}

	const total = data.reduce((sum, item) => sum + Number(item.value), 0);

	return data.map((item) => ({
		...item,
		percentage: calculatePercentage(item.value, total),
	}));
}

/**
 * Check whether a dataset contains any finite
 * chart values, including valid zero values.
 */
export function hasChartData(data, fields = ["value"]) {
	if (!Array.isArray(data)) {
		return false;
	}

	return data.some((row) =>
		fields.some((field) => toChartNumber(row?.[field]) !== null),
	);
}

/**
 * Check whether a donut has at least one
 * positive category to render.
 */
export function hasDonutData(data) {
	return (
		Array.isArray(data) && data.some((row) => toChartNumber(row?.value) > 0)
	);
}

/**
 * Format a date label without timezone shifts.
 */
export function formatChartDate(value, granularity = CHART_GRANULARITY.DAILY) {
	const date = normalizeChartDate(value);

	if (!date) {
		return "—";
	}

	const options =
		granularity === CHART_GRANULARITY.MONTHLY
			? {
					month: "short",
					year: "numeric",
				}
			: {
					month: "short",
					day: "numeric",
				};

	return new Intl.DateTimeFormat("en-US", {
		...options,
		timeZone: "UTC",
	}).format(new Date(`${date}T00:00:00.000Z`));
}
