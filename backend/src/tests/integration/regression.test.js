import { test, before, after } from "node:test";

import assert from "node:assert/strict";

const BASE_URL = process.env.TEST_BASE_URL;

assert.equal(
	process.env.NODE_ENV,
	"test",
	"Regression tests require NODE_ENV=test",
);

assert.equal(
	BASE_URL,
	"http://localhost:4001/api",
	"Regression tests require the isolated test API",
);

const sessions = {};

let sellerAProducts = [];
let sellerBProducts = [];

async function request(path, { method = "GET", token, body } = {}) {
	const headers = {
		Accept: "application/json",
	};

	if (body !== undefined) {
		headers["Content-Type"] = "application/json";
	}

	if (token) {
		headers.Authorization = `Bearer ${token}`;
	}

	const response = await fetch(`${BASE_URL}${path}`, {
		method,
		headers,
		body: body === undefined ? undefined : JSON.stringify(body),
		signal: AbortSignal.timeout(15000),
	});

	const text = await response.text();

	let data = null;

	if (text) {
		try {
			data = JSON.parse(text);
		} catch {
			data = text;
		}
	}

	return {
		status: response.status,
		data,
	};
}

async function login(prefix, expectedRole) {
	const email = process.env[`${prefix}_EMAIL`];

	const password = process.env[`${prefix}_PASSWORD`];

	assert.ok(email && password, `Missing credentials for ${prefix}`);

	const response = await request("/auth/login", {
		method: "POST",
		body: {
			email,
			password,
		},
	});

	assert.equal(response.status, 200, `${prefix} login failed`);

	assert.ok(response.data?.accessToken);
	assert.ok(response.data?.refreshToken);
	assert.ok(response.data?.user?.Id);

	assert.equal(response.data.user.Role, expectedRole);

	return response.data;
}

function token(account) {
	return sessions[account].accessToken;
}

before(async () => {
	sessions.admin = await login("TEST_ADMIN", "Administrator");

	sessions.sellerA = await login("TEST_SELLER_A", "Seller");

	sessions.sellerB = await login("TEST_SELLER_B", "Seller");

	sessions.customer = await login("TEST_CUSTOMER", "Customer");

	assert.notEqual(
		sessions.sellerA.user.Id,
		sessions.sellerB.user.Id,
		"Two independent Seller accounts are required",
	);
});

after(async () => {
	for (const session of Object.values(sessions)) {
		const response = await request("/auth/logout", {
			method: "POST",
			body: {
				refreshToken: session.refreshToken,
			},
		});

		assert.ok(
			response.status >= 200 && response.status < 300,
			"Test session logout failed",
		);
	}
});

// Authentication

test("Administrator role is correct", () => {
	assert.equal(sessions.admin.user.Role, "Administrator");
});

test("Seller A role is correct", () => {
	assert.equal(sessions.sellerA.user.Role, "Seller");
});

test("Seller B role is correct", () => {
	assert.equal(sessions.sellerB.user.Role, "Seller");
});

test("Customer role is correct", () => {
	assert.equal(sessions.customer.user.Role, "Customer");
});

test("Invalid password is rejected", async () => {
	const response = await request("/auth/login", {
		method: "POST",
		body: {
			email: process.env.TEST_CUSTOMER_EMAIL,
			password: "Invalid-QA-Password-987!",
		},
	});

	assert.equal(response.status, 401);
});

// Public API

test("Public product catalog is accessible", async () => {
	const response = await request("/products");

	assert.equal(response.status, 200);
	assert.ok(Array.isArray(response.data.rows));
	assert.ok(Number.isFinite(Number(response.data.total)));
});

test("Public categories are accessible", async () => {
	const response = await request("/categories");

	assert.equal(response.status, 200);
	assert.ok(Array.isArray(response.data));
});

test("Public brands are accessible", async () => {
	const response = await request("/brands");

	assert.equal(response.status, 200);
	assert.ok(Array.isArray(response.data));
});

// Product management

test("Guest cannot access products/mine", async () => {
	const response = await request("/products/mine");

	assert.equal(response.status, 401);
});

test("Invalid JWT is rejected", async () => {
	const response = await request("/products/mine", {
		token: "invalid-test-token",
	});

	assert.equal(response.status, 401);
});

test("Customer cannot access products/mine", async () => {
	const response = await request("/products/mine", {
		token: token("customer"),
	});

	assert.equal(response.status, 403);
});

test("Administrator can list management products", async () => {
	const response = await request("/products/mine", {
		token: token("admin"),
	});

	assert.equal(response.status, 200);
	assert.ok(Array.isArray(response.data));
});

test("Seller A receives only owned products", async () => {
	const response = await request("/products/mine", {
		token: token("sellerA"),
	});

	assert.equal(response.status, 200);
	assert.ok(Array.isArray(response.data));

	sellerAProducts = response.data;

	assert.ok(
		sellerAProducts.length > 0,
		"Seller A needs an active test product",
	);

	for (const product of sellerAProducts) {
		assert.equal(Number(product.SellerId), Number(sessions.sellerA.user.Id));
	}
});

test("Seller B receives only owned products", async () => {
	const response = await request("/products/mine", {
		token: token("sellerB"),
	});

	assert.equal(response.status, 200);
	assert.ok(Array.isArray(response.data));

	sellerBProducts = response.data;

	assert.ok(
		sellerBProducts.length > 0,
		"Seller B needs an active test product",
	);

	for (const product of sellerBProducts) {
		assert.equal(Number(product.SellerId), Number(sessions.sellerB.user.Id));
	}
});

test("Seller product lists do not overlap", () => {
	assert.ok(sellerAProducts.length > 0);
	assert.ok(sellerBProducts.length > 0);

	const sellerAIds = new Set(
		sellerAProducts.map((product) => Number(product.Id)),
	);

	for (const product of sellerBProducts) {
		assert.equal(sellerAIds.has(Number(product.Id)), false);
	}
});

// Administrator-only APIs

const adminEndpoints = [
	"/orders/admin/dashboard",
	"/orders/admin/all",
	"/inventory/dashboard",
	"/inventory/products",
	"/inventory/history",
];

for (const endpoint of adminEndpoints) {
	test(`Administrator can access ${endpoint}`, async () => {
		const response = await request(endpoint, {
			token: token("admin"),
		});

		assert.equal(response.status, 200);
	});

	test(`Seller cannot access ${endpoint}`, async () => {
		const response = await request(endpoint, {
			token: token("sellerA"),
		});

		assert.equal(response.status, 403);
	});

	test(`Customer cannot access ${endpoint}`, async () => {
		const response = await request(endpoint, {
			token: token("customer"),
		});

		assert.equal(response.status, 403);
	});
}

// JWT refresh rotation

test("Customer refresh token is rotated", async () => {
	const previousToken = sessions.customer.refreshToken;

	const response = await request("/auth/refresh", {
		method: "POST",
		body: {
			refreshToken: previousToken,
		},
	});

	assert.equal(response.status, 200);
	assert.ok(response.data?.accessToken);
	assert.ok(response.data?.refreshToken);

	assert.notEqual(response.data.refreshToken, previousToken);

	sessions.customer = {
		...sessions.customer,
		...response.data,
	};

	const reused = await request("/auth/refresh", {
		method: "POST",
		body: {
			refreshToken: previousToken,
		},
	});

	assert.ok(
		reused.status === 400 || reused.status === 401 || reused.status === 403,
		"Previously rotated refresh token must be rejected",
	);
});
