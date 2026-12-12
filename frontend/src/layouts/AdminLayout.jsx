import { useEffect, useState } from "react";

import { Alert, Box, Typography, useMediaQuery } from "@mui/material";

import { useTheme } from "@mui/material/styles";

import { Outlet, useLocation } from "react-router-dom";

import useAuth from "../hooks/useAuth.js";

import AdminSidebar from "../components/admin/AdminSidebar.jsx";
import AdminHeader from "../components/admin/AdminHeader.jsx";
import AdminBreadcrumbs from "../components/admin/AdminBreadcrumbs.jsx";

export default function AdminLayout() {
	const theme = useTheme();

	const location = useLocation();

	const isMobile = useMediaQuery(theme.breakpoints.down("md"));

	const [mobileOpen, setMobileOpen] = useState(false);

	const [collapsed, setCollapsed] = useState(false);

	const { notice, clearNotice } = useAuth();

	// Close mobile drawer when the route changes.

	useEffect(() => {
		setMobileOpen(false);
	}, [location.pathname]);

	// Reset temporary drawer when returning
	// to desktop mode.

	useEffect(() => {
		if (!isMobile) {
			setMobileOpen(false);
		}
	}, [isMobile]);

	const toggleSidebar = () => {
		if (isMobile) {
			setMobileOpen((previous) => !previous);
		} else {
			setCollapsed((previous) => !previous);
		}
	};

	return (
		<Box
			sx={{
				display: "flex",
				minHeight: "100vh",
				bgcolor: "background.default",
			}}
		>
			{/* Administrator sidebar */}

			<AdminSidebar
				isMobile={isMobile}
				mobileOpen={mobileOpen}
				onMobileClose={() => setMobileOpen(false)}
				collapsed={collapsed}
				onToggleCollapse={() => setCollapsed((previous) => !previous)}
			/>

			{/* Main workspace */}

			<Box
				sx={{
					flexGrow: 1,
					minWidth: 0,
					minHeight: "100vh",
					display: "flex",
					flexDirection: "column",
				}}
			>
				{/* Top navigation */}

				<AdminHeader onToggleSidebar={toggleSidebar} />

				{/* Main page content */}

				<Box
					component="main"
					sx={{
						flexGrow: 1,
						width: "100%",
						boxSizing: "border-box",
						p: {
							xs: 2,
							sm: 3,
							lg: 4,
						},
					}}
				>
					<AdminBreadcrumbs />

					{notice && (
						<Alert severity="warning" onClose={clearNotice} sx={{ mb: 3 }}>
							{notice}
						</Alert>
					)}

					{/* Render the active admin page */}

					<Outlet />
				</Box>

				{/* Footer */}

				<Box
					component="footer"
					sx={{
						px: 3,
						py: 2,
						bgcolor: "background.paper",
						borderTop: "1px solid",
						borderColor: "divider",
					}}
				>
					<Typography variant="caption" color="text.secondary">
						© {new Date().getFullYear()} PrismTech. Administrator Portal.
					</Typography>
				</Box>
			</Box>
		</Box>
	);
}
