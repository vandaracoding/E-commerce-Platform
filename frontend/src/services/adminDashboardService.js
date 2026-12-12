import api from "./api.js";

import { DASHBOARD_ENDPOINTS } from "../constants/dashboard.js";

import { validateDashboardFilters } from "../utils/dashboardDate.js";

async function requestDashboard(endpoint, params = {}, { signal } = {}) {
	const response = await api.get(endpoint, {
		params,
		signal,
	});

	if (!response.data || typeof response.data !== "object") {
		throw new Error("Invalid dashboard API response.");
	}

	return response.data;
}

function getDateParams(filters) {
	return {
		startDate: filters.startDate,
		endDate: filters.endDate,
	};
}

export function getSummary(filters, options = {}) {
	return requestDashboard(
		DASHBOARD_ENDPOINTS.SUMMARY,
		getDateParams(filters),
		options,
	);
}

export function getOrderTrend(filters, options = {}) {
	return requestDashboard(
		DASHBOARD_ENDPOINTS.ORDER_TREND,
		{
			...getDateParams(filters),
			granularity: filters.granularity,
		},
		options,
	);
}

export function getOrderStatus(filters, options = {}) {
	return requestDashboard(
		DASHBOARD_ENDPOINTS.ORDER_STATUS,
		getDateParams(filters),
		options,
	);
}

export function getRecentOrders(filters, options = {}) {
	return requestDashboard(
		DASHBOARD_ENDPOINTS.RECENT_ORDERS,
		getDateParams(filters),
		options,
	);
}

export function getInventoryAlerts(options = {}) {
	return requestDashboard(DASHBOARD_ENDPOINTS.INVENTORY_ALERTS, {}, options);
}

export async function getDashboard(filters, { signal } = {}) {
	const validation = validateDashboardFilters(filters);

	if (!validation.valid) {
		throw new Error(Object.values(validation.errors)[0]);
	}

	const options = { signal };

	const [summary, orderTrend, orderStatus, recentOrders, inventoryAlerts] =
		await Promise.all([
			getSummary(filters, options),
			getOrderTrend(filters, options),
			getOrderStatus(filters, options),
			getRecentOrders(filters, options),
			getInventoryAlerts(options),
		]);

	return {
		summary,
		orderTrend,
		orderStatus,
		recentOrders,
		inventoryAlerts,
	};
}

const adminDashboardService = {
	getSummary,
	getOrderTrend,
	getOrderStatus,
	getRecentOrders,
	getInventoryAlerts,
	getDashboard,
};

export default adminDashboardService;
