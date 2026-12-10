import { Navigate, Outlet, useLocation } from "react-router-dom";

import useAuth from "../hooks/useAuth.js";

import { ROLES } from "../constants/roles.js";

export default function GuestRoute({ children }) {
	const { user, isAuthenticated, loading } = useAuth();

	const location = useLocation();

	// Keep the form mounted during login.
	// AuthForm already manages its loading state.

	if (loading || !isAuthenticated) {
		return children ?? <Outlet />;
	}

	const from = location.state?.from;

	const pathname = from?.pathname;

	const safeReturnPath =
		typeof pathname === "string" &&
		pathname.startsWith("/") &&
		!pathname.startsWith("//") &&
		!/[\\\u0000-\u0020]/.test(pathname) &&
		!["/login", "/register", "/unauthorized"].includes(
			pathname.toLowerCase().replace(/\/+$/, ""),
		);

	const safeSearch =
		typeof from?.search === "string" && from.search.startsWith("?")
			? from.search
			: "";

	const safeHash =
		typeof from?.hash === "string" && from.hash.startsWith("#")
			? from.hash
			: "";

	let defaultDestination = "/";

	if (user?.Role === ROLES.ADMIN) {
		defaultDestination = "/admin/dashboard";
	} else if (user?.Role === ROLES.SELLER) {
		defaultDestination = "/seller/dashboard";
	}

	const destination = safeReturnPath
		? {
				pathname,
				search: safeSearch,
				hash: safeHash,
			}
		: defaultDestination;

	return <Navigate to={destination} replace />;
}
