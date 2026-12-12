/**
 * PrismTech — Dashboard Formatting Utilities
 * Phase 4.2.5
 */

export const UNAVAILABLE_VALUE = "—";

const currencyFormatter = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	minimumFractionDigits: 2,
	maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("en-US", {
	maximumFractionDigits: 0,
});

const percentageFormatter = new Intl.NumberFormat("en-US", {
	minimumFractionDigits: 1,
	maximumFractionDigits: 1,
});

/**
 * Convert valid API numeric values into numbers.
 * Preserve missing values as null.
 */
export function toMetricNumber(value) {
	if (value === null || value === undefined || typeof value === "boolean") {
		return null;
	}

	if (typeof value !== "number" && typeof value !== "string") {
		return null;
	}

	if (typeof value === "string" && value.trim() === "") {
		return null;
	}

	const number = Number(value);

	return Number.isFinite(number) ? number : null;
}

/**
 * Format financial values.
 */
export function formatCurrency(value) {
	const number = toMetricNumber(value);

	return number === null ? UNAVAILABLE_VALUE : currencyFormatter.format(number);
}

/**
 * Format integer counts.
 */
export function formatNumber(value) {
	const number = toMetricNumber(value);

	return number === null ? UNAVAILABLE_VALUE : numberFormatter.format(number);
}

/**
 * Input must already represent percentage points.
 * Example: 75.5 becomes 75.5%.
 */
export function formatPercentage(value) {
	const number = toMetricNumber(value);

	return number === null
		? UNAVAILABLE_VALUE
		: `${percentageFormatter.format(number)}%`;
}

/**
 * Calculate percentage from numerator and denominator.
 */
export function calculatePercentage(numerator, denominator) {
	const top = toMetricNumber(numerator);
	const bottom = toMetricNumber(denominator);

	if (top === null || bottom === null || bottom <= 0 || top < 0) {
		return null;
	}

	return (top / bottom) * 100;
}

/**
 * Format KPI according to its configured type.
 */
export function formatMetric(value, format = "number") {
	switch (format) {
		case "currency":
			return formatCurrency(value);

		case "percentage":
			return formatPercentage(value);

		case "number":
		default:
			return formatNumber(value);
	}
}

/**
 * Format the last successful dashboard refresh.
 */
export function formatLastUpdated(value) {
	if (!value) {
		return UNAVAILABLE_VALUE;
	}

	const date = new Date(value);

	if (Number.isNaN(date.getTime())) {
		return UNAVAILABLE_VALUE;
	}

	return new Intl.DateTimeFormat("en-GB", {
		timeZone: "Asia/Phnom_Penh",
		dateStyle: "medium",
		timeStyle: "medium",
	}).format(date);
}
