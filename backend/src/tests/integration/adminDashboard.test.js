import test from "node:test";
import assert from "node:assert/strict";

// ==========================================
// 1. Dedicated test environment
// ==========================================

const BASE_URL = process.env.TEST_BASE_URL;

if (
	process.env.NODE_ENV !== "test" ||
	BASE_URL !== "http://localhost:4001/api"
) {
	throw new Error("Dashboard tests require the dedicated test environment");
}

const requiredVariables = [
	"TEST_ADMIN_EMAIL",
	"TEST_ADMIN_PASSWORD",
	"TEST_CUSTOMER_EMAIL",
	"TEST_CUSTOMER_PASSWORD",
	"TEST_SELLER_EMAIL",
	"TEST_SELLER_PASSWORD",
];

for (const key of requiredVariables) {
	if (!process.env[key]) {
		throw new Error(`Missing test environment variable: ${key}`);
	}
}

const DASHBOARD = "/admin/dashboard";

const ENDPOINTS = [
	"/summary",
	"/order-trend",
	"/order-status",
	"/recent-orders",
	"/inventory-alerts",
];

const REPORTING_QUERY =
	"?startDate=2026-01-01" + "&endDate=2026-12-31" + "&currency=USD";

// ==========================================
// 2. HTTP request helper
// ==========================================

async function request(path, { method = "GET", token, body } = {}) {
	const headers = {
		Accept: "application/json",
	};

	if (token) {
		headers.Authorization = `Bearer ${token}`;
	}

	if (body !== undefined) {
		headers["Content-Type"] = "application/json";
	}

	const response = await fetch(`${BASE_URL}${path}`, {
		method,
		headers,

		body: body === undefined ? undefined : JSON.stringify(body),

		signal: AbortSignal.timeout(15000),
	});

	const raw = await response.text();

	let data;

	try {
		data = JSON.parse(raw);
	} catch {
		data = raw;
	}

	return {
		status: response.status,
		headers: response.headers,
		data,
	};
}

// ==========================================
// 3. Authentication helper
// ==========================================

async function login(email, password, role) {
	const result = await request("/auth/login", {
		method: "POST",
		body: { email, password },
	});

	assert.equal(result.status, 200, `${role} login failed`);

	assert.equal(result.data.user.Role, role);

	assert.ok(result.data.accessToken);

	return result.data;
}

async function logout(session) {
	if (!session?.refreshToken) return;

	const result = await request("/auth/logout", {
		method: "POST",
		body: {
			refreshToken: session.refreshToken,
		},
	});

	assert.equal(result.status, 204);
}

// ==========================================
// 4. Financial comparison helper
// ==========================================

function moneyEqual(actual, expected) {
	assert.ok(Number.isFinite(actual));
	assert.ok(Number.isFinite(expected));

	assert.ok(
		Math.abs(actual - expected) < 0.00005,
		`Expected ${actual} to equal ${expected}`,
	);
}

function sum(rows, field) {
	return rows.reduce((total, row) => total + row[field], 0);
}

// ==========================================
// 5. Integration test suite
// ==========================================

test("PrismTech Phase 4.2.3 Dashboard API", async (t) => {
	const sessions = [];

	t.after(async () => {
		for (const session of sessions) {
			await logout(session);
		}
	});

	const admin = await login(
		process.env.TEST_ADMIN_EMAIL,
		process.env.TEST_ADMIN_PASSWORD,
		"Administrator",
	);

	sessions.push(admin);

	const customer = await login(
		process.env.TEST_CUSTOMER_EMAIL,
		process.env.TEST_CUSTOMER_PASSWORD,
		"Customer",
	);

	sessions.push(customer);

	const seller = await login(
		process.env.TEST_SELLER_EMAIL,
		process.env.TEST_SELLER_PASSWORD,
		"Seller",
	);

	sessions.push(seller);

	const adminToken = admin.accessToken;

	// ==================================
	// TEST 01: Missing authentication
	// ==================================

	await t.test("All endpoints require authentication", async () => {
		for (const endpoint of ENDPOINTS) {
			const result = await request(DASHBOARD + endpoint);

			assert.equal(result.status, 401, endpoint);
		}
	});

	// ==================================
	// TEST 02: Invalid JWT
	// ==================================

	await t.test("Invalid JWT is rejected", async () => {
		const result = await request(DASHBOARD + "/summary", {
			token: "invalid-token",
		});

		assert.equal(result.status, 401);
	});

	// ==================================
	// TEST 03: Customer access
	// ==================================

	await t.test("Customers cannot access dashboard", async () => {
		for (const endpoint of ENDPOINTS) {
			const result = await request(DASHBOARD + endpoint, {
				token: customer.accessToken,
			});

			assert.equal(result.status, 403, endpoint);
		}
	});

	// ==================================
	// TEST 04: Seller access
	// ==================================

	await t.test("Sellers cannot access dashboard", async () => {
		for (const endpoint of ENDPOINTS) {
			const result = await request(DASHBOARD + endpoint, {
				token: seller.accessToken,
			});

			assert.equal(result.status, 403, endpoint);
		}
	});

	// ==================================
	// TEST 05: Administrator access
	// ==================================

	await t.test("Administrator can access all endpoints", async () => {
		for (const endpoint of ENDPOINTS) {
			const result = await request(DASHBOARD + endpoint, { token: adminToken });

			assert.equal(result.status, 200, endpoint);

			assert.ok(result.data.meta);

			assert.ok(Object.hasOwn(result.data, "data"));

			assert.match(result.headers.get("cache-control") || "", /no-store/);
		}
	});

	// ==================================
	// TEST 06: Summary response
	// ==================================

	const summaryResult = await request(
		DASHBOARD + "/summary" + REPORTING_QUERY,

		{ token: adminToken },
	);

	assert.equal(summaryResult.status, 200);

	const summary = summaryResult.data.data;

	await t.test("Summary contains all KPI groups", () => {
		assert.ok(summary.financial);
		assert.ok(summary.orders);
		assert.ok(summary.customers);
		assert.ok(summary.inventory);

		assert.equal(summaryResult.data.meta.currency, "USD");
	});

	// ==================================
	// TEST 07: Financial reconciliation
	// ==================================

	await t.test("Financial KPI values reconcile", () => {
		const f = summary.financial;

		moneyEqual(f.grossOrderValue, f.totalOrderValue + f.cancelledOrderValue);

		moneyEqual(
			f.outstandingOrderValue,
			f.totalOrderValue - f.recordedPaidAmount + f.overpaidAmount,
		);

		assert.ok(f.deliveredOrderValue <= f.totalOrderValue);

		assert.ok(f.collectedCODAmount <= f.recordedPaidAmount);
	});

	// ==================================
	// TEST 08: Order counts
	// ==================================

	await t.test("Order status counts reconcile", () => {
		const o = summary.orders;

		assert.equal(
			o.totalOrders,

			o.pendingOrders +
				o.confirmedOrders +
				o.processingOrders +
				o.shippedOrders +
				o.deliveredOrders +
				o.cancelledOrders +
				o.otherOrders,
		);

		assert.equal(o.nonCancelledOrders, o.totalOrders - o.cancelledOrders);
	});

	// ==================================
	// TEST 09: Customer metrics
	// ==================================

	await t.test("Customer metrics reconcile", () => {
		const c = summary.customers;

		assert.ok(c.activeCustomers <= c.totalCustomers);

		assert.ok(c.newCustomers <= c.totalCustomers);

		assert.ok(c.repeatCustomers <= c.purchasingCustomers);
	});

	// ==================================
	// TEST 10: Inventory metrics
	// ==================================

	await t.test("Inventory metrics reconcile", () => {
		const i = summary.inventory;

		assert.equal(
			i.activeProducts,

			i.healthyStockProducts + i.lowStockProducts + i.outOfStockProducts,
		);

		assert.equal(
			i.inStockProducts,

			i.healthyStockProducts + i.lowStockProducts,
		);
	});

	// ==================================
	// TEST 11: Daily trend
	// ==================================

	await t.test("Daily trend reconciles with summary", async () => {
		const result = await request(
			DASHBOARD + "/order-trend" + REPORTING_QUERY + "&granularity=DAY",

			{ token: adminToken },
		);

		assert.equal(result.status, 200);

		const rows = result.data.data;

		assert.equal(rows.length, 365);

		assert.equal(rows[0].periodDate, "2026-01-01");

		assert.equal(rows.at(-1).periodDate, "2026-12-31");

		assert.equal(sum(rows, "totalOrders"), summary.orders.totalOrders);

		moneyEqual(sum(rows, "totalOrderValue"), summary.financial.totalOrderValue);
	});

	// ==================================
	// TEST 12: Monthly trend
	// ==================================

	await t.test("Monthly trend reconciles with summary", async () => {
		const result = await request(
			DASHBOARD + "/order-trend" + REPORTING_QUERY + "&granularity=MONTH",

			{ token: adminToken },
		);

		assert.equal(result.status, 200);

		const rows = result.data.data;

		assert.equal(rows.length, 12);

		assert.equal(sum(rows, "totalOrders"), summary.orders.totalOrders);

		moneyEqual(sum(rows, "totalOrderValue"), summary.financial.totalOrderValue);
	});

	// ==================================
	// TEST 13: Order status distribution
	// ==================================

	await t.test("Order status distribution reconciles", async () => {
		const result = await request(
			DASHBOARD + "/order-status" + REPORTING_QUERY,

			{ token: adminToken },
		);

		assert.equal(result.status, 200);

		const rows = result.data.data;

		assert.deepEqual(
			rows.map((row) => row.status),
			[
				"Pending",
				"Confirmed",
				"Processing",
				"Shipped",
				"Delivered",
				"Cancelled",
				"Other",
			],
		);

		assert.equal(sum(rows, "orderCount"), summary.orders.totalOrders);

		moneyEqual(sum(rows, "orderValue"), summary.financial.grossOrderValue);
	});

	// ==================================
	// TEST 14: Recent orders
	// ==================================

	await t.test("Recent orders respect limit and dates", async () => {
		const result = await request(
			DASHBOARD + "/recent-orders" + REPORTING_QUERY + "&limit=5",

			{ token: adminToken },
		);

		assert.equal(result.status, 200);

		const rows = result.data.data;

		assert.ok(rows.length <= 5);

		assert.equal(result.data.meta.returnedCount, rows.length);

		const start = Date.parse(result.data.meta.startUtc);

		const end = Date.parse(result.data.meta.endUtcExclusive);

		for (const row of rows) {
			const createdAt = Date.parse(row.createdAtUtc);

			assert.ok(createdAt >= start);
			assert.ok(createdAt < end);

			assert.equal(row.currency, "USD");
		}

		for (let i = 1; i < rows.length; i++) {
			assert.ok(
				Date.parse(rows[i - 1].createdAtUtc) >=
					Date.parse(rows[i].createdAtUtc),
			);
		}
	});

	// ==================================
	// TEST 15: Inventory alerts
	// ==================================

	await t.test("Inventory alerts are valid", async () => {
		const result = await request(
			DASHBOARD + "/inventory-alerts?limit=5",

			{ token: adminToken },
		);

		assert.equal(result.status, 200);

		const rows = result.data.data;

		assert.ok(rows.length <= 5);

		for (const row of rows) {
			assert.ok(row.stock >= 0);

			assert.ok(row.stock <= row.minimumStock);

			assert.equal(row.alertPriority, row.stock === 0 ? "Critical" : "Warning");
		}

		for (let i = 1; i < rows.length; i++) {
			assert.ok(rows[i - 1].stock <= rows[i].stock);
		}
	});

	// ==================================
	// TEST 16: Invalid query parameters
	// ==================================

	await t.test("Invalid query parameters are rejected", async () => {
		const paths = [
			"/summary?startDate=2026-02-30",

			"/summary?startDate=2026-12-12" + "&endDate=2026-12-01",

			"/summary?startDate=2024-01-01" + "&endDate=2026-12-31",

			"/summary?currency=KHR",

			"/summary?unexpected=true",

			"/summary?startDate=2026-12-01" + "&startDate=2026-12-02",

			"/order-trend?granularity=YEAR",

			"/recent-orders?limit=0",

			"/recent-orders?limit=101",

			"/inventory-alerts?limit=1.5",

			"/inventory-alerts?limit=abc",

			"/inventory-alerts?startDate=2026-12-01",
		];

		for (const path of paths) {
			const result = await request(DASHBOARD + path, { token: adminToken });

			assert.equal(result.status, 400, path);
		}
	});

	// ==================================
	// TEST 17: Injection-like input
	// ==================================

	await t.test("Injection-like date input is rejected", async () => {
		const invalidDate = encodeURIComponent("2026-12-01' OR 1=1 --");

		const result = await request(
			DASHBOARD + "/summary?startDate=" + invalidDate,

			{ token: adminToken },
		);

		assert.equal(result.status, 400);
	});

	// ==================================
	// TEST 18: Empty reporting period
	// ==================================

	await t.test("Empty reporting period is handled", async () => {
		const query = "?startDate=2000-01-01" + "&endDate=2000-01-07";

		const result = await request(
			DASHBOARD + "/summary" + query,

			{ token: adminToken },
		);

		assert.equal(result.status, 200);

		const data = result.data.data;

		assert.equal(data.orders.totalOrders, 0);

		assert.equal(data.financial.totalOrderValue, 0);

		assert.equal(data.financial.averageOrderValue, null);

		assert.equal(data.orders.deliveryRate, null);

		const trend = await request(
			DASHBOARD + "/order-trend" + query,

			{ token: adminToken },
		);

		assert.equal(trend.status, 200);

		assert.equal(trend.data.data.length, 7);

		for (const row of trend.data.data) {
			assert.equal(row.totalOrders, 0);

			assert.equal(row.totalOrderValue, 0);
		}
	});

	// ==================================
	// TEST 19: Existing API regression
	// ==================================

	await t.test(
		"Existing administrator orders API remains available",
		async () => {
			const result = await request("/orders/admin/dashboard", {
				token: adminToken,
			});

			assert.equal(result.status, 200);
		},
	);
});
