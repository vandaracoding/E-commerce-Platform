import { Navigate, Outlet, useLocation } from "react-router-dom";

import { Box, CircularProgress } from "@mui/material";

import useAuth from "../hooks/useAuth.js";

import { ROLES } from "../constants/roles.js";

export default function GuestRoute({ children }) {
	const { user, isAuthenticated, loading } = useAuth();

	const location = useLocation();

	if (loading) {
		return (
			<Box
				sx={{
					minHeight: "40vh",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
				}}
			>
				<CircularProgress />
			</Box>
		);
	}

	if (isAuthenticated) {
		const from = location.state?.from;

		const pathname = from?.pathname;

		const safeReturnPath =
			typeof pathname === "string" &&
			pathname.startsWith("/") &&
			!pathname.startsWith("//") &&
			!pathname.includes("\\") &&
			!["/login", "/register", "/unauthorized"].includes(pathname);

		const destination = safeReturnPath
			? {
					pathname,
					search: from.search || "",
					hash: from.hash || "",
				}
			: user?.Role === ROLES.ADMIN
				? "/admin/dashboard"
				: "/";

		return <Navigate to={destination} replace />;
	}

	return children ?? <Outlet />;
}
