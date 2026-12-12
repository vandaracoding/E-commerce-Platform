export const DASHBOARD_TIMEZONE = "Asia/Phnom_Penh";

export const DASHBOARD_CURRENCY = "USD";

export const DASHBOARD_API_BASE = "/admin/dashboard";

export const DASHBOARD_ENDPOINTS = Object.freeze({
	SUMMARY: `${DASHBOARD_API_BASE}/summary`,
	ORDER_TREND: `${DASHBOARD_API_BASE}/order-trend`,
	ORDER_STATUS: `${DASHBOARD_API_BASE}/order-status`,
	RECENT_ORDERS: `${DASHBOARD_API_BASE}/recent-orders`,
	INVENTORY_ALERTS: `${DASHBOARD_API_BASE}/inventory-alerts`,
});

export const DASHBOARD_PRESETS = Object.freeze({
	TODAY: "TODAY",
	LAST_7_DAYS: "LAST_7_DAYS",
	LAST_30_DAYS: "LAST_30_DAYS",
	THIS_MONTH: "THIS_MONTH",
	LAST_MONTH: "LAST_MONTH",
	CUSTOM: "CUSTOM",
});

export const DASHBOARD_PRESET_OPTIONS = Object.freeze([
	{ value: DASHBOARD_PRESETS.TODAY, label: "Today" },
	{ value: DASHBOARD_PRESETS.LAST_7_DAYS, label: "Last 7 days" },
	{ value: DASHBOARD_PRESETS.LAST_30_DAYS, label: "Last 30 days" },
	{ value: DASHBOARD_PRESETS.THIS_MONTH, label: "This month" },
	{ value: DASHBOARD_PRESETS.LAST_MONTH, label: "Previous month" },
	{ value: DASHBOARD_PRESETS.CUSTOM, label: "Custom date range" },
]);

export const DASHBOARD_GRANULARITY = Object.freeze({
	DAY: "DAY",
	MONTH: "MONTH",
});

export const DASHBOARD_DEFAULTS = Object.freeze({
	PRESET: DASHBOARD_PRESETS.LAST_30_DAYS,
	GRANULARITY: DASHBOARD_GRANULARITY.DAY,
	AUTO_REFRESH: false,
	REFRESH_INTERVAL: 60_000,
	MAX_RANGE_DAYS: 366,
});

export const DASHBOARD_REFRESH_OPTIONS = Object.freeze([
	{ value: 30_000, label: "Every 30 seconds" },
	{ value: 60_000, label: "Every minute" },
	{ value: 300_000, label: "Every 5 minutes" },
]);
