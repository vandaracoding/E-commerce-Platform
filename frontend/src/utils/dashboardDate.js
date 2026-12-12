/**
 * PrismTech — Administrator Dashboard Date Utilities
 * Phase 4.2.4 — Frontend Dashboard Service
 */

const BUSINESS_TIME_ZONE = "Asia/Phnom_Penh";

const MAX_RANGE_DAYS = 366;

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * 1. Get the current Cambodia business date.
 */
export function getBusinessToday(now = new Date()) {
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone: BUSINESS_TIME_ZONE,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).formatToParts(now);

	const year = parts.find((part) => part.type === "year").value;

	const month = parts.find((part) => part.type === "month").value;

	const day = parts.find((part) => part.type === "day").value;

	return `${year}-${month}-${day}`;
}

/**
 * 2. Parse a strict YYYY-MM-DD date.
 * Returns a UTC Date object or null.
 */
export function parseDateOnly(value) {
	if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
		return null;
	}

	const [year, month, day] = value.split("-").map(Number);

	if (year < 1) {
		return null;
	}

	const date = new Date(0);

	date.setUTCFullYear(year, month - 1, day);
	date.setUTCHours(0, 0, 0, 0);

	if (
		date.getUTCFullYear() !== year ||
		date.getUTCMonth() !== month - 1 ||
		date.getUTCDate() !== day
	) {
		return null;
	}

	return date;
}

/**
 * 3. Format a UTC Date as YYYY-MM-DD.
 */
export function formatDateOnly(date) {
	if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
		return null;
	}

	const year = date.getUTCFullYear().toString().padStart(4, "0");

	const month = (date.getUTCMonth() + 1).toString().padStart(2, "0");

	const day = date.getUTCDate().toString().padStart(2, "0");

	return `${year}-${month}-${day}`;
}

/**
 * 4. Add or subtract calendar days.
 */
export function addDays(value, days) {
	const date = parseDateOnly(value);

	if (!date || !Number.isInteger(days)) {
		return null;
	}

	date.setUTCDate(date.getUTCDate() + days);

	return formatDateOnly(date);
}

/**
 * 5. Calculate the inclusive number of days.
 */
export function getInclusiveDays(startDate, endDate) {
	const start = parseDateOnly(startDate);
	const end = parseDateOnly(endDate);

	if (!start || !end) {
		return null;
	}

	return (
		Math.round((end.getTime() - start.getTime()) / MILLISECONDS_PER_DAY) + 1
	);
}

/**
 * 6. Generate predefined dashboard date ranges.
 */
export function getPresetRange(preset, today = getBusinessToday()) {
	const currentDate = parseDateOnly(today);

	if (!currentDate) {
		throw new Error("Invalid business date.");
	}

	switch (preset) {
		case "TODAY":
			return {
				startDate: today,
				endDate: today,
			};

		case "LAST_7_DAYS":
			return {
				startDate: addDays(today, -6),
				endDate: today,
			};

		case "LAST_30_DAYS":
			return {
				startDate: addDays(today, -29),
				endDate: today,
			};

		case "THIS_MONTH":
			return {
				startDate: `${today.slice(0, 7)}-01`,
				endDate: today,
			};

		case "LAST_MONTH": {
			const firstDayOfCurrentMonth = `${today.slice(0, 7)}-01`;

			const lastDayOfPreviousMonth = addDays(firstDayOfCurrentMonth, -1);

			return {
				startDate: `${lastDayOfPreviousMonth.slice(0, 7)}-01`,
				endDate: lastDayOfPreviousMonth,
			};
		}

		case "CUSTOM":
			return {
				startDate: today,
				endDate: today,
			};

		default:
			throw new Error(`Unsupported date preset: ${preset}`);
	}
}

/**
 * 7. Validate dashboard filter values.
 */
export function validateDashboardFilters(filters = {}) {
	const errors = {};

	const { startDate, endDate, granularity } = filters;

	const start = parseDateOnly(startDate);
	const end = parseDateOnly(endDate);

	if (!start) {
		errors.startDate = "A valid start date is required.";
	}

	if (!end) {
		errors.endDate = "A valid end date is required.";
	}

	if (start && end) {
		if (start.getTime() > end.getTime()) {
			errors.endDate = "End date must be on or after start date.";
		} else {
			const inclusiveDays = getInclusiveDays(startDate, endDate);

			if (inclusiveDays > MAX_RANGE_DAYS) {
				errors.endDate = `Date range cannot exceed ${MAX_RANGE_DAYS} days.`;
			}
		}
	}

	if (!["DAY", "MONTH"].includes(granularity)) {
		errors.granularity = "Granularity must be DAY or MONTH.";
	}

	return {
		valid: Object.keys(errors).length === 0,
		errors,
	};
}
