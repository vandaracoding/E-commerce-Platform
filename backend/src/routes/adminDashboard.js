import { Router } from "express";

import { requireUser, roles } from "./auth.js";

import { route, fail } from "../utils.js";

import adminDashboardService from "../services/adminDashboardService.js";

import {
	getDashboardFilters,
	getDashboardGranularity,
	getDashboardLimit,
} from "../utils/dashboardDateRange.js";

export const adminDashboard = Router();

// ==========================================
// 1. Security middleware
// ==========================================

adminDashboard.use((req, res, next) => {
	res.set("Cache-Control", "no-store");
	next();
});

adminDashboard.use(requireUser);

adminDashboard.use(roles("Administrator"));

// ==========================================
// 2. Query parameter allowlist
// ==========================================

function validateQueryKeys(query, allowed) {
	for (const key of Object.keys(query)) {
		if (!allowed.includes(key)) {
			fail(400, `Unsupported query parameter: ${key}`);
		}
	}
}

const REPORTING_KEYS = ["startDate", "endDate", "currency"];

// ==========================================
// 3. Dashboard summary
// GET /api/admin/dashboard/summary
// ==========================================

adminDashboard.get(
	"/summary",

	route(async (req, res) => {
		validateQueryKeys(req.query, REPORTING_KEYS);

		const filters = getDashboardFilters(req.query);

		const result = await adminDashboardService.getSummary(filters);

		res.status(200).json(result);
	}),
);

// ==========================================
// 4. Order trend
// GET /api/admin/dashboard/order-trend
// ==========================================

adminDashboard.get(
	"/order-trend",

	route(async (req, res) => {
		validateQueryKeys(req.query, [...REPORTING_KEYS, "granularity"]);

		const filters = getDashboardFilters(req.query);

		const granularity = getDashboardGranularity(req.query.granularity);

		const result = await adminDashboardService.getOrderTrend(
			filters,
			granularity,
		);

		res.status(200).json(result);
	}),
);

// ==========================================
// 5. Order status distribution
// GET /api/admin/dashboard/order-status
// ==========================================

adminDashboard.get(
	"/order-status",

	route(async (req, res) => {
		validateQueryKeys(req.query, REPORTING_KEYS);

		const filters = getDashboardFilters(req.query);

		const result = await adminDashboardService.getOrderStatus(filters);

		res.status(200).json(result);
	}),
);

// ==========================================
// 6. Recent orders
// GET /api/admin/dashboard/recent-orders
// ==========================================

adminDashboard.get(
	"/recent-orders",

	route(async (req, res) => {
		validateQueryKeys(req.query, [...REPORTING_KEYS, "limit"]);

		const filters = getDashboardFilters(req.query);

		const limit = getDashboardLimit(req.query.limit);

		const result = await adminDashboardService.getRecentOrders(filters, limit);

		res.status(200).json(result);
	}),
);

// ==========================================
// 7. Current inventory alerts
// GET /api/admin/dashboard/inventory-alerts
// ==========================================

adminDashboard.get(
	"/inventory-alerts",

	route(async (req, res) => {
		validateQueryKeys(req.query, ["limit"]);

		const limit = getDashboardLimit(req.query.limit);

		const result = await adminDashboardService.getInventoryAlerts(limit);

		res.status(200).json(result);
	}),
);

export default adminDashboard;
