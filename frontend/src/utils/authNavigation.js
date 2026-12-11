import { ROLES } from "../constants/roles.js";

export function getDefaultDestination(user) {
	switch (user?.Role) {
		case ROLES.ADMIN:
			return "/admin/dashboard";

		case ROLES.SELLER:
			return "/seller/dashboard";

		default:
			return "/";
	}
}

export function canAccessDestination(user, pathname) {
	const path = pathname.toLowerCase().replace(/\/+$/, "") || "/";

	const isAdminPath = path === "/admin" || path.startsWith("/admin/");

	const isSellerPath = path === "/seller" || path.startsWith("/seller/");

	if (isAdminPath) {
		return user?.Role === ROLES.ADMIN;
	}

	if (isSellerPath) {
		return user?.Role === ROLES.SELLER;
	}

	if (path === "/manage") {
		return user?.Role === ROLES.ADMIN || user?.Role === ROLES.SELLER;
	}

	return true;
}

export function getLoginDestination(user, from) {
	const defaultDestination = getDefaultDestination(user);

	const pathname = from?.pathname;

	const validPath =
		typeof pathname === "string" &&
		pathname.startsWith("/") &&
		!pathname.startsWith("//") &&
		!/[\\\u0000-\u0020]/.test(pathname);

	if (!validPath) {
		return defaultDestination;
	}

	const normalizedPath = pathname.toLowerCase().replace(/\/+$/, "") || "/";

	const excludedPaths = [
		"/login",
		"/register",
		"/unauthorized",
		"/forgot",
		"/reset",
	];

	if (excludedPaths.includes(normalizedPath)) {
		return defaultDestination;
	}

	// Check role permission before redirecting.
	if (!canAccessDestination(user, pathname)) {
		return defaultDestination;
	}

	return {
		pathname,

		search:
			typeof from?.search === "string" && from.search.startsWith("?")
				? from.search
				: "",

		hash:
			typeof from?.hash === "string" && from.hash.startsWith("#")
				? from.hash
				: "",
	};
}
