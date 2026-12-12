// React
import { useEffect, useState } from "react";

// Material UI
import {
	Alert,
	Box,
	Button,
	Card,
	CardContent,
	Chip,
	CircularProgress,
	Stack,
	Typography,
} from "@mui/material";

// React Router
import { Link } from "react-router-dom";

// Phase 4.2.4 — Dashboard hooks
import useDashboardFilters from "../../hooks/useDashboardFilters.js";
import useAdminDashboard from "../../hooks/useAdminDashboard.js";

// Phase 4.2.4 — Dashboard components
import DashboardFilters from "../../components/admin/dashboard/DashboardFilters.jsx";
import DashboardRequestState from "../../components/admin/dashboard/DashboardRequestState.jsx";

const MODULE_COLORS = {
	products: "#5945e8",
	orders: "#2563eb",
	inventory: "#15803d",
};

export default function AdminDashboard() {
	const { user } = useAuth();

	const modules = ADMIN_NAVIGATION.filter(
		(item) => item.path !== "/admin/dashboard",
	);

	const filterState = useDashboardFilters();

	const dashboard = useAdminDashboard(filterState.filters);

	return (
		<Box>
			{/* Page title */}

			<Stack
				direction={{
					xs: "column",
					sm: "row",
				}}
				justifyContent="space-between"
				alignItems={{
					xs: "flex-start",
					sm: "center",
				}}
				spacing={2}
				sx={{ mb: 3 }}
			>
				<Box>
					<Typography variant="h4" fontWeight={800} gutterBottom>
						Dashboard
					</Typography>

					<Typography color="text.secondary">
						Welcome to your PrismTech administration workspace.
					</Typography>
				</Box>

				<Chip
					icon={<AdminIcon name="shield" />}
					label="Administrator Workspace"
					color="primary"
					variant="outlined"
				/>
			</Stack>

			{/* Welcome banner */}

			<Card
				sx={{
					mb: 4,
					color: "#ffffff",
					background: "linear-gradient(120deg, #5945e8, #4030b8)",
					border: 0,
				}}
			>
				<CardContent
					sx={{
						p: {
							xs: 3,
							md: 4,
						},
					}}
				>
					<Stack
						direction={{
							xs: "column",
							md: "row",
						}}
						alignItems={{
							xs: "flex-start",
							md: "center",
						}}
						justifyContent="space-between"
						spacing={3}
					>
						<Box>
							<Typography
								variant="h4"
								fontWeight={800}
								gutterBottom
								sx={{
									fontSize: {
										xs: 24,
										md: 32,
									},
								}}
							>
								Welcome back, {user?.Name || "Administrator"}!
							</Typography>

							<Typography
								sx={{
									color: "#e4dfff",
									maxWidth: 600,
								}}
							>
								Manage your products, customer orders and inventory from one
								centralized workspace.
							</Typography>
						</Box>

						<Button
							component={Link}
							to="/admin/orders"
							variant="contained"
							endIcon={<AdminIcon name="arrowRight" />}
							sx={{
								bgcolor: "#ffffff",
								color: "primary.main",
								flexShrink: 0,

								"&:hover": {
									bgcolor: "#f0edff",
								},
							}}
						>
							Manage Orders
						</Button>
					</Stack>
				</CardContent>
			</Card>

			{/* Quick access modules */}

			<Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
				Management Modules
			</Typography>

			<Box
				sx={{
					display: "grid",
					gridTemplateColumns: {
						xs: "1fr",
						sm: "repeat(2, minmax(0, 1fr))",
						lg: "repeat(3, minmax(0, 1fr))",
					},
					gap: 3,
					mb: 4,
				}}
			>
				{modules.map((item) => (
					<Card
						key={item.path}
						sx={{
							display: "flex",
							flexDirection: "column",
							transition: "transform 0.2s, box-shadow 0.2s",

							"&:hover": {
								transform: "translateY(-3px)",
								boxShadow: 4,
							},
						}}
					>
						<CardContent
							sx={{
								p: 3,
								flexGrow: 1,
								display: "flex",
								flexDirection: "column",
							}}
						>
							<Box
								sx={{
									width: 52,
									height: 52,
									display: "grid",
									placeItems: "center",
									borderRadius: 3,
									bgcolor: `${MODULE_COLORS[item.icon] || "#5945e8"}15`,
									color: MODULE_COLORS[item.icon] || "#5945e8",
									mb: 2,
								}}
							>
								<AdminIcon name={item.icon} fontSize="large" />
							</Box>

							<Typography variant="h6" fontWeight={700} gutterBottom>
								{item.label}
							</Typography>

							<Typography
								variant="body2"
								color="text.secondary"
								sx={{
									mb: 3,
									flexGrow: 1,
								}}
							>
								{item.description}
							</Typography>

							<Button
								component={Link}
								to={item.path}
								variant="outlined"
								endIcon={<AdminIcon name="arrowRight" />}
								fullWidth
							>
								Open {item.label}
							</Button>
						</CardContent>
					</Card>
				))}
			</Box>

			{/* Workspace information */}

			<Card>
				<CardContent sx={{ p: 3 }}>
					<Typography variant="h6" fontWeight={700} gutterBottom>
						Workspace Overview
					</Typography>

					<Typography color="text.secondary" sx={{ mb: 2 }}>
						Your management modules are available through the sidebar. Business
						analytics will be added in the next dashboard milestone.
					</Typography>

					<Stack direction="row" flexWrap="wrap" useFlexGap gap={1}>
						<Chip label="Product Management" variant="outlined" />

						<Chip label="Order Management" variant="outlined" />

						<Chip label="Inventory Management" variant="outlined" />
					</Stack>
				</CardContent>
			</Card>
		</Box>
	);
}
