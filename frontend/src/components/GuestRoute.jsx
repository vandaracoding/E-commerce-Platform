import React from "react";

import { Navigate, Outlet, useLocation } from "react-router-dom";

import useAuth from "../hooks/useAuth.js";

import { getLoginDestination } from "../utils/authNavigation.js";

export default function GuestRoute({ children }) {
	const { user, isAuthenticated, loading } = useAuth();

	const location = useLocation();

	if (loading || !isAuthenticated) {
		return children ?? <Outlet />;
	}

	return (
		<Navigate to={getLoginDestination(user, location.state?.from)} replace />
	);
}
