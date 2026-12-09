import { Navigate, Outlet } from "react-router-dom";

import { Box, CircularProgress } from "@mui/material";

import useAuth from "../hooks/useAuth.js";

export default function GuestRoute({ children }) {
	const { isAuthenticated, loading } = useAuth();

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
		return <Navigate to="/" replace />;
	}

	return children ?? <Outlet />;
}
