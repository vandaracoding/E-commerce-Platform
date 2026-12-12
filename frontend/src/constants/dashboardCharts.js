export const CHART_GRANULARITY = Object.freeze({
	DAILY: "daily",
	MONTHLY: "monthly",
});

export const CHART_GRANULARITY_OPTIONS = Object.freeze([
	{
		value: CHART_GRANULARITY.DAILY,
		label: "Daily",
	},
	{
		value: CHART_GRANULARITY.MONTHLY,
		label: "Monthly",
	},
]);

export const CHART_COLORS = Object.freeze({
	primary: "#6366F1",
	secondary: "#8B5CF6",
	success: "#16A34A",
	warning: "#F59E0B",
	error: "#EF4444",
	info: "#0EA5E9",
	neutral: "#64748B",
});

export const FINANCIAL_CHART_COLORS = Object.freeze({
	orderValue: "#6366F1",
	deliveredOrderValue: "#16A34A",
	paidAmount: "#0EA5E9",
	pendingPaymentAmount: "#F59E0B",
});

export const ORDER_STATUS_COLORS = Object.freeze({
	pending: "#F59E0B",
	confirmed: "#0EA5E9",
	processing: "#8B5CF6",
	shipped: "#2563EB",
	delivered: "#16A34A",
	cancelled: "#EF4444",
	refunded: "#EC4899",
	other: "#64748B",
});

export const INVENTORY_STATUS_COLORS = Object.freeze({
	healthy: "#16A34A",
	lowStock: "#F59E0B",
	outOfStock: "#EF4444",
	other: "#64748B",
});

export const CHART_DEFAULTS = Object.freeze({
	height: 320,
	mobileHeight: 260,
	animationDuration: 400,
	currency: "USD",
	locale: "en-US",
});

export const CHART_PALETTE = Object.freeze([
	"#6366F1",
	"#0EA5E9",
	"#16A34A",
	"#F59E0B",
	"#EF4444",
	"#8B5CF6",
	"#EC4899",
	"#64748B",
]);
