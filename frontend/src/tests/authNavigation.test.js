import test from "node:test";
import assert from "node:assert/strict";

import {
	getDefaultDestination,
	getLoginDestination,
	canAccessDestination,
} from "../utils/authNavigation.js";

import { ROLES } from "../constants/roles.js";

const admin = {
	Id: 1,
	Role: ROLES.ADMIN,
};

const seller = {
	Id: 2,
	Role: ROLES.SELLER,
};

const customer = {
	Id: 3,
	Role: ROLES.CUSTOMER,
};

// Default login destinations

test("Administrator default destination", () => {
	assert.equal(getDefaultDestination(admin), "/admin/dashboard");
});

test("Seller default destination", () => {
	assert.equal(getDefaultDestination(seller), "/seller/dashboard");
});

test("Customer default destination", () => {
	assert.equal(getDefaultDestination(customer), "/");
});

// Cross-role redirection

test("Seller cannot redirect to admin dashboard", () => {
	assert.equal(
		getLoginDestination(seller, {
			pathname: "/admin/dashboard",
		}),
		"/seller/dashboard",
	);
});

test("Administrator cannot redirect to seller dashboard", () => {
	assert.equal(
		getLoginDestination(admin, {
			pathname: "/seller/dashboard",
		}),
		"/admin/dashboard",
	);
});

test("Customer cannot redirect to admin products", () => {
	assert.equal(
		getLoginDestination(customer, {
			pathname: "/admin/products",
		}),
		"/",
	);
});

test("Customer cannot redirect to seller products", () => {
	assert.equal(
		getLoginDestination(customer, {
			pathname: "/seller/products",
		}),
		"/",
	);
});

test("Seller cannot redirect to admin categories", () => {
	assert.equal(
		getLoginDestination(seller, {
			pathname: "/admin/categories",
		}),
		"/seller/dashboard",
	);
});

// Preserve valid destinations

test("Customer returns to cart after login", () => {
	assert.deepEqual(
		getLoginDestination(customer, {
			pathname: "/cart",
		}),
		{
			pathname: "/cart",
			search: "",
			hash: "",
		},
	);
});

test("Preserve search parameters and hash", () => {
	assert.deepEqual(
		getLoginDestination(customer, {
			pathname: "/",
			search: "?category=1",
			hash: "#products",
		}),
		{
			pathname: "/",
			search: "?category=1",
			hash: "#products",
		},
	);
});

test("Seller can return to own product management", () => {
	assert.equal(canAccessDestination(seller, "/seller/products"), true);
});

test("Administrator can access categories", () => {
	assert.equal(canAccessDestination(admin, "/admin/categories"), true);
});

// Invalid destinations

test("Reject external redirect", () => {
	assert.equal(
		getLoginDestination(seller, {
			pathname: "https://example.com",
		}),
		"/seller/dashboard",
	);
});

test("Reject protocol-relative redirect", () => {
	assert.equal(
		getLoginDestination(seller, {
			pathname: "//example.com",
		}),
		"/seller/dashboard",
	);
});

test("Reject backslash redirect", () => {
	assert.equal(
		getLoginDestination(customer, {
			pathname: "/\\example.com",
		}),
		"/",
	);
});

test("Prevent login redirect loop", () => {
	assert.equal(
		getLoginDestination(admin, {
			pathname: "/login",
		}),
		"/admin/dashboard",
	);
});

test("Missing requested path uses default destination", () => {
	assert.equal(getLoginDestination(seller), "/seller/dashboard");
});

test("Customer cannot access legacy management route", () => {
	assert.equal(canAccessDestination(customer, "/manage"), false);
});

test("Admin path checks are case insensitive", () => {
	assert.equal(canAccessDestination(seller, "/ADMIN/dashboard"), false);
});

test("Seller portal root is restricted", () => {
	assert.equal(canAccessDestination(customer, "/seller/"), false);
});
