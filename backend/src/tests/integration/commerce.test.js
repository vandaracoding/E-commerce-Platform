import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const BASE_URL = process.env.TEST_BASE_URL;

if (
	process.env.NODE_ENV !== "test" ||
	BASE_URL !== "http://localhost:4001/api"
) {
	throw new Error("Integration tests require the dedicated test environment");
}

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
		data,
	};
}

async function login(email, password) {
	const response = await request("/auth/login", {
		method: "POST",
		body: {
			email,
			password,
		},
	});

	assert.equal(response.status, 200, JSON.stringify(response.data));

	assert.ok(response.data.accessToken);

	return response.data.accessToken;
}

test("PrismTech Phase 3 integration", async (t) => {
	let adminToken;
	let customerToken;
	let productId;

	const product = {
		CategoryId: Number(process.env.TEST_CATEGORY_ID),
		BrandId: Number(process.env.TEST_BRAND_ID),
		SKU: `QA-${randomUUID()}`,
		Name: "Integration Test Product",
		Price: 100,
		Stock: 999,
		Description: "Automated integration test",
		ImageUrl: "",
	};

	// 1. Administrator authentication

	await t.test("Administrator login", async () => {
		adminToken = await login(
			process.env.TEST_ADMIN_EMAIL,
			process.env.TEST_ADMIN_PASSWORD,
		);
	});

	// 2. Customer authentication

	await t.test("Customer login", async () => {
		customerToken = await login(
			process.env.TEST_CUSTOMER_EMAIL,
			process.env.TEST_CUSTOMER_PASSWORD,
		);
	});

	assert.ok(adminToken);
	assert.ok(customerToken);

	// 3. Unauthorized access

	await t.test("Inventory requires authentication", async () => {
		const result = await request("/inventory/dashboard");

		assert.equal(result.status, 401);
	});

	// 4. Role-based access

	await t.test("Customer cannot access inventory", async () => {
		const result = await request("/inventory/dashboard", {
			token: customerToken,
		});

		assert.equal(result.status, 403);
	});

	// 5. Create test product

	await t.test("Create product", async () => {
		const result = await request("/products", {
			method: "POST",
			token: adminToken,
			body: product,
		});

		assert.equal(result.status, 201, JSON.stringify(result.data));

		productId = result.data.Id;

		assert.ok(productId);
	});

	assert.ok(productId);

	// 6. Verify initial stock

	await t.test("New product starts with zero stock", async () => {
		const result = await request(`/products/${productId}`);

		assert.equal(result.status, 200);

		assert.equal(Number(result.data.Stock), 0);
	});

	// 7. Receive inventory

	await t.test("Receive 100 units", async () => {
		const result = await request("/inventory/stock-in", {
			method: "POST",
			token: adminToken,
			body: {
				productId,
				quantity: 100,
				note: "Automated opening stock",
			},
		});

		assert.equal(result.status, 201, JSON.stringify(result.data));

		assert.equal(Number(result.data.stockAfter), 100);
	});

	// 8. Protect stock from product editing

	await t.test("Direct stock update is prevented", async () => {
		const result = await request(`/products/${productId}`, {
			method: "PUT",
			token: adminToken,
			body: {
				...product,
				Price: 120,
				Stock: 5000,
			},
		});

		assert.equal(result.status, 200);

		const updated = await request(`/products/${productId}`);

		assert.equal(updated.status, 200);

		assert.equal(Number(updated.data.Price), 120);

		assert.equal(Number(updated.data.Stock), 100);
	});

	// 9. Negative stock prevention

	await t.test("Cannot remove excessive stock", async () => {
		const result = await request("/inventory/stock-out", {
			method: "POST",
			token: adminToken,
			body: {
				productId,
				quantity: 101,
				note: "Negative stock test",
			},
		});

		assert.equal(result.status, 409);

		const current = await request(`/products/${productId}`);

		assert.equal(current.status, 200);

		assert.equal(Number(current.data.Stock), 100);
	});

	// 10. Inventory history

	await t.test("Inventory history is accurate", async () => {
		const result = await request(`/inventory/history?productId=${productId}`, {
			token: adminToken,
		});

		assert.equal(result.status, 200);

		const items = result.data.items;

		assert.equal(items.length, 1);

		assert.equal(items[0].TransactionType, "PURCHASE");

		assert.equal(Number(items[0].QuantityChange), 100);
	});

	// 11. Shopping cart

	await t.test("Customer adds product to cart", async () => {
		const result = await request("/cart/items", {
			method: "POST",
			token: customerToken,
			body: {
				productId,
				quantity: 5,
			},
		});

		assert.ok([200, 201].includes(result.status), JSON.stringify(result.data));
	});

	// 12. Verify cart calculation

	await t.test("Cart quantity and total are correct", async () => {
		const result = await request("/cart", {
			token: customerToken,
		});

		assert.equal(result.status, 200);

		const item = result.data.items.find(
			(x) => Number(x.ProductId) === Number(productId),
		);

		assert.ok(item);

		assert.equal(Number(item.Quantity), 5);

		assert.equal(Number(item.LineTotal), 600);
	});

	// 13. Cart must not deduct inventory

	await t.test("Cart does not deduct stock", async () => {
		const result = await request(`/products/${productId}`);

		assert.equal(result.status, 200);

		assert.equal(Number(result.data.Stock), 100);
	});

	// 14. Reject excessive cart quantity

	await t.test("Cart cannot exceed available stock", async () => {
		const result = await request("/cart/items", {
			method: "POST",
			token: customerToken,
			body: {
				productId,
				quantity: 101,
			},
		});

		assert.ok([400, 409].includes(result.status), JSON.stringify(result.data));
	});
	await t.test("Concurrent stock-out prevents overselling", async () => {
		const adjustment = await request("/inventory/adjustment", {
			method: "POST",
			token: adminToken,
			body: {
				productId,
				quantity: 10,
				note: "Prepare concurrency test",
			},
		});

		assert.equal(adjustment.status, 201);

		const stockOut = () =>
			request("/inventory/stock-out", {
				method: "POST",
				token: adminToken,
				body: {
					productId,
					quantity: 7,
					note: "Concurrent stock-out test",
				},
			});

		const results = await Promise.all([stockOut(), stockOut()]);

		const statuses = results.map((x) => x.status).sort((a, b) => a - b);

		assert.deepEqual(statuses, [201, 409]);

		const current = await request(`/products/${productId}`);

		assert.equal(current.status, 200);

		assert.equal(Number(current.data.Stock), 3);
	});
});
