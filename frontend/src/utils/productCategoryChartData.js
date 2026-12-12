export const RANKING_METRIC = Object.freeze({
	QUANTITY: "quantitySold",
	ORDER_VALUE: "orderValue",
});

export const RANKING_LIMITS = Object.freeze([5, 10, 20]);

export const CATEGORY_COLORS = Object.freeze([
	"#6366F1",
	"#0EA5E9",
	"#16A34A",
	"#F59E0B",
	"#8B5CF6",
	"#EC4899",
	"#14B8A6",
	"#64748B",
]);

export function toValidMetric(value) {
	if (
		value === null ||
		value === undefined ||
		typeof value === "boolean" ||
		(typeof value !== "number" && typeof value !== "string") ||
		(typeof value === "string" && value.trim() === "")
	) {
		return null;
	}

	const number = Number(value);

	return Number.isFinite(number) && number >= 0 ? number : null;
}

export function toValidQuantity(value) {
	const number = toValidMetric(value);

	return number !== null && Number.isSafeInteger(number) ? number : null;
}

function normalizeRows(rows, idKey, nameKey, fallbackName) {
	if (!Array.isArray(rows)) {
		return [];
	}

	const ids = new Set();

	return rows.map((item) => {
		if (
			!item ||
			item[idKey] === null ||
			item[idKey] === undefined ||
			String(item[idKey]).trim() === ""
		) {
			throw new Error(`Missing required ${idKey}.`);
		}

		const id = String(item[idKey]);

		if (ids.has(id)) {
			throw new Error(`Duplicate analytics ID: ${id}`);
		}

		ids.add(id);

		return {
			id,
			name: String(item[nameKey] ?? "").trim() || fallbackName,

			quantitySold: toValidQuantity(item.quantitySold),

			orderValue: toValidMetric(item.orderValue),
		};
	});
}

export function normalizeProductData(rows = []) {
	return normalizeRows(rows, "productId", "productName", "Unnamed product");
}

export function normalizeCategoryData(rows = []) {
	return normalizeRows(rows, "categoryId", "categoryName", "Uncategorized");
}

export function rankAnalyticsData(
	rows = [],
	metric = RANKING_METRIC.QUANTITY,
	limit = 10,
) {
	if (!Object.values(RANKING_METRIC).includes(metric)) {
		throw new Error("Unsupported ranking metric.");
	}

	if (!RANKING_LIMITS.includes(limit)) {
		throw new Error("Unsupported ranking limit.");
	}

	return rows
		.filter((item) => item[metric] !== null && Number.isFinite(item[metric]))
		.sort(
			(a, b) =>
				b[metric] - a[metric] ||
				a.name.localeCompare(b.name) ||
				a.id.localeCompare(b.id),
		)
		.slice(0, limit)
		.map((item, index) => ({
			...item,
			rank: index + 1,
			value: item[metric],
		}));
}

export function buildCategoryDistribution(rows = []) {
	const validRows = rows.filter(
		(item) =>
			item.orderValue !== null &&
			Number.isFinite(item.orderValue) &&
			item.orderValue > 0,
	);

	const sorted = [...validRows].sort(
		(a, b) => b.orderValue - a.orderValue || a.id.localeCompare(b.id),
	);

	const total = sorted.reduce((sum, item) => sum + item.orderValue, 0);

	return sorted.map((item, index) => ({
		id: item.id,
		name: item.name,
		value: item.orderValue,

		percentage: total > 0 ? (item.orderValue / total) * 100 : 0,

		color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
	}));
}

export function prepareAnalyticsData(builder) {
	try {
		return {
			data: builder(),
			error: null,
		};
	} catch (error) {
		return {
			data: [],
			error: error.message,
		};
	}
}
