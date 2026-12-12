import DashboardOverview from "../../components/admin/dashboard/DashboardOverview.jsx";
import {
	Alert,
	Box,
	Card,
	CardContent,
	Chip,
	Stack,
	Typography,
} from "@mui/material";

import useDashboardFilters from "../../hooks/useDashboardFilters.js";

import useAdminDashboard from "../../hooks/useAdminDashboard.js";

import DashboardFilters from "../../components/admin/dashboard/DashboardFilters.jsx";

import DashboardRequestState from "../../components/admin/dashboard/DashboardRequestState.jsx";

const ENDPOINTS = [
	{ label: "Summary", key: "summary" },
	{ label: "Order Trend", key: "orderTrend" },
	{ label: "Order Status", key: "orderStatus" },
	{ label: "Recent Orders", key: "recentOrders" },
	{ label: "Inventory Alerts", key: "inventoryAlerts" },
];

export default function AdminDashboard() {
	const filterState = useDashboardFilters();

	const dashboard = useAdminDashboard(filterState.filters);

	if (!dashboard.isAdmin) {
		return <Alert severity="error">Administrator access is required.</Alert>;
	}

	return (
		<Stack spacing={3}>
			<Box>
				<Typography variant="h4" fontWeight={800}>
					Administrator Dashboard
				</Typography>

				<Typography color="text.secondary">
					Monitor PrismTech business performance.
				</Typography>
			</Box>

			<DashboardFilters filterState={filterState} dashboard={dashboard} />

			<DashboardRequestState dashboard={dashboard}>
				<Card>
					<CardContent>
						<Stack spacing={3}>
							<Typography variant="h6" fontWeight={700}>
								Dashboard API Connection
							</Typography>

							<Typography color="text.secondary">
								{filterState.filters.startDate}
								{" to "}
								{filterState.filters.endDate}
							</Typography>

							{ENDPOINTS.map(({ label, key }) => (
								<Stack
									key={key}
									direction="row"
									alignItems="center"
									justifyContent="space-between"
									sx={{
										p: 2,
										border: 1,
										borderColor: "divider",
										borderRadius: 2,
									}}
								>
									<Typography>{label}</Typography>

									<Chip
										size="small"
										label={dashboard.data?.[key] ? "Loaded" : "Unavailable"}
										color={dashboard.data?.[key] ? "success" : "default"}
									/>
								</Stack>
							))}

							<Typography variant="caption" color="text.secondary">
								Last updated:{" "}
								{dashboard.lastUpdated
									? dashboard.lastUpdated.toLocaleString("en-GB", {
											timeZone: "Asia/Phnom_Penh",
										})
									: "Not loaded"}
							</Typography>
						</Stack>
					</CardContent>
				</Card>
			</DashboardRequestState>
		</Stack>
	);
}
