import { useEffect, useState } from "react";

import { Alert, Box, Typography, useMediaQuery } from "@mui/material";

import { useTheme } from "@mui/material/styles";

import { Outlet, useLocation } from "react-router-dom";

import useAuth from "../hooks/useAuth.js";

import SellerSidebar from "../components/seller/SellerSidebar.jsx";

import SellerHeader from "../components/seller/SellerHeader.jsx";

import SellerBreadcrumbs from "../components/seller/SellerBreadcrumbs.jsx";

export default function SellerLayout() {
	const theme = useTheme();

	const location = useLocation();

	const isMobile = useMediaQuery(theme.breakpoints.down("md"));

	const [mobileOpen, setMobileOpen] = useState(false);

	const [collapsed, setCollapsed] = useState(false);

	const { notice, clearNotice } = useAuth();

	useEffect(() => {
		setMobileOpen(false);
	}, [location.pathname]);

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
			{/* Seller sidebar */}

			<SellerSidebar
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
				<SellerHeader onToggleSidebar={toggleSidebar} />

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
					<SellerBreadcrumbs />

					{notice && (
						<Alert severity="warning" onClose={clearNotice} sx={{ mb: 3 }}>
							{notice}
						</Alert>
					)}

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
						© {new Date().getFullYear()} PrismTech. Seller Center.
					</Typography>
				</Box>
			</Box>
		</Box>
	);
}
