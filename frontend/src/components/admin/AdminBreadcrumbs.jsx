import { Breadcrumbs, Link as MuiLink, Typography } from "@mui/material";

import { Link as RouterLink, useLocation } from "react-router-dom";

import { ADMIN_NAVIGATION } from "../../constants/adminNavigation.js";

import AdminIcon from "./AdminIcon.jsx";

export default function AdminBreadcrumbs() {
	const location = useLocation();

	const currentItem = ADMIN_NAVIGATION.find(
		(item) =>
			location.pathname === item.path ||
			location.pathname.startsWith(item.path + "/"),
	);

	return (
		<Breadcrumbs
			aria-label="Breadcrumb"
			separator={<AdminIcon name="chevronRight" fontSize="small" />}
			sx={{ mb: 3 }}
		>
			<MuiLink
				component={RouterLink}
				to="/admin/dashboard"
				underline="hover"
				color="text.secondary"
				sx={{
					display: "inline-flex",
					alignItems: "center",
					gap: 0.75,
					fontSize: 14,
				}}
			>
				<AdminIcon name="home" fontSize="small" />
				Administration
			</MuiLink>

			<Typography
				color="text.primary"
				fontSize={14}
				fontWeight={600}
				aria-current="page"
			>
				{currentItem?.label || "Dashboard"}
			</Typography>
		</Breadcrumbs>
	);
}
