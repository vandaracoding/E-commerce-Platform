import { Navigate, Outlet, useLocation } from "react-router-dom";

import { Box, CircularProgress, Typography } from "@mui/material";

import useAuth from "../hooks/useAuth.js";

import { ROLE_GROUPS, isAllowedRole } from "../constants/roles.js";

export default function ProtectedRoute({
	children,
	allowedRoles = ROLE_GROUPS.AUTHENTICATED,
}) {
	const { user, loading, isAuthenticated } = useAuth();

	const location = useLocation();

	// Wait for authentication operations
	if (loading) {
		return (
			<Box
				sx={{
					minHeight: "40vh",
					display: "flex",
					flexDirection: "column",
					justifyContent: "center",
					alignItems: "center",
					gap: 2,
				}}
			>
				<CircularProgress />

				<Typography color="text.secondary">
					Verifying your session...
				</Typography>
			</Box>
		);
	}

	// Require authentication
	if (!isAuthenticated || !user) {
		return (
			<Navigate
				to="/login"
				replace
				state={{
					from: location,
				}}
			/>
		);
	}

	// Require an authorized role
	if (!isAllowedRole(user.Role, allowedRoles)) {
		return (
			<Navigate
				to="/unauthorized"
				replace
				state={{
					from: location.pathname,
				}}
			/>
		);
	}

	// Render the protected content
	return children ?? <Outlet />;
}
