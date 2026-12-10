import { Breadcrumbs, Link as MuiLink, Typography } from "@mui/material";

import { Link as RouterLink, useLocation } from "react-router-dom";

import { SELLER_NAVIGATION } from "../../constants/sellerNavigation.js";

import AdminIcon from "../admin/AdminIcon.jsx";

export default function SellerBreadcrumbs() {
	const location = useLocation();

	const currentItem = SELLER_NAVIGATION.find(
		(item) =>
			location.pathname === item.path ||
			location.pathname.startsWith(item.path + "/"),
	);

	return (
		<Breadcrumbs
			aria-label="Seller breadcrumb"
			separator={<AdminIcon name="chevronRight" fontSize="small" />}
			sx={{ mb: 3 }}
		>
			<MuiLink
				component={RouterLink}
				to="/seller/dashboard"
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
				Seller Center
			</MuiLink>

			<Typography
				color="text.primary"
				fontSize={14}
				fontWeight={600}
				aria-current="page"
			>
				{currentItem?.label || "Page not found"}
			</Typography>
		</Breadcrumbs>
	);
}
