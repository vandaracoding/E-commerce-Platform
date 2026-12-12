import { useMemo } from "react";

import { Alert, Box, Button, Divider, Stack, Typography } from "@mui/material";

import SvgIcon from "@mui/material/SvgIcon";

// Dashboard hooks
import useDashboardFilters from "../../hooks/useDashboardFilters.js";
import useAdminDashboard from "../../hooks/useAdminDashboard.js";

// Dashboard constants
import { DASHBOARD_GRANULARITY } from "../../constants/dashboard.js";
import { CHART_GRANULARITY } from "../../constants/dashboardCharts.js";

// Dashboard utilities
import normalizeDashboardSummary from "../../utils/dashboardMetrics.js";

// Dashboard components
import DashboardFilters from "./dashboard/DashboardFilters.jsx";
import DashboardRequestState from "./dashboard/DashboardRequestState.jsx";
import DashboardOverview from "./dashboard/DashboardOverview.jsx";

// Dashboard chart groups
import FinancialOrderCharts from "./dashboard/charts/FinancialOrderCharts.jsx";
import CustomerInventoryCharts from "./dashboard/charts/CustomerInventoryCharts.jsx";
import ProductCategoryCharts from "./dashboard/charts/ProductCategoryCharts.jsx";

/* ==================================================
   1. Refresh Icon
   ================================================== */

function RefreshIcon(props) {
	return (
		<SvgIcon {...props}>
			<g
				fill="none"
				stroke="currentColor"
				strokeWidth="1.8"
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				<path d="M20 4v6h-6" />
				<path d="M20 10a8 8 0 1 0-2 8" />
			</g>
		</SvgIcon>
	);
}

/* ==================================================
   2. Responsive Dashboard Heading
   ================================================== */

function DashboardHeading({ loading, refreshing, onRefresh }) {
	return (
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
		>
			<Box sx={{ minWidth: 0 }}>
				<Typography
					component="h1"
					variant="h4"
					fontWeight={800}
					sx={{
						fontSize: {
							xs: "1.6rem",
							sm: "2rem",
							lg: "2.2rem",
						},
					}}
				>
					Administrator Dashboard
				</Typography>

				<Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
					Monitor financial performance, orders, customers and inventory.
				</Typography>
			</Box>

			<Button
				variant="outlined"
				startIcon={<RefreshIcon />}
				onClick={onRefresh}
				disabled={loading || refreshing}
				sx={{
					width: {
						xs: "100%",
						sm: "auto",
					},
					minHeight: 42,
					flexShrink: 0,
					fontWeight: 600,
					whiteSpace: "nowrap",
				}}
			>
				{refreshing ? "Refreshing..." : "Refresh Dashboard"}
			</Button>
		</Stack>
	);
}

/* ==================================================
   3. Convert Dashboard Granularity
   ================================================== */

function getChartGranularity(granularity) {
	return granularity === DASHBOARD_GRANULARITY.MONTH
		? CHART_GRANULARITY.MONTHLY
		: CHART_GRANULARITY.DAILY;
}

/* ==================================================
   4. Main Administrator Dashboard
   ================================================== */

export default function AdminDashboard() {
	/* ----------------------------------------------
       4.1. Dashboard Filter State
       ---------------------------------------------- */

	const filterState = useDashboardFilters();

	/* ----------------------------------------------
       4.2. Dashboard API State
       ---------------------------------------------- */

	const dashboard = useAdminDashboard(filterState.filters);

	/* ----------------------------------------------
       4.3. Normalize Existing Summary Data
       ---------------------------------------------- */

	const summaryResponse = dashboard.data?.summary;

	const metrics = useMemo(
		() => normalizeDashboardSummary(summaryResponse) ?? {},
		[summaryResponse],
	);

	const hasSummary =
		summaryResponse?.data !== null && summaryResponse?.data !== undefined;

	/* ----------------------------------------------
       4.4. Chart Granularity
       ---------------------------------------------- */

	const chartGranularity = getChartGranularity(filterState.filters.granularity);

	/* ----------------------------------------------
       4.5. Administrator Access Validation
       ---------------------------------------------- */

	if (!dashboard.isAdmin) {
		return <Alert severity="error">Administrator access is required.</Alert>;
	}

	/* ----------------------------------------------
       4.6. Manual Refresh Handler
       ---------------------------------------------- */

	const handleRefresh = () => {
		dashboard.refresh();
	};

	/* ----------------------------------------------
       4.7. Verified Summary Datasets
       ---------------------------------------------- */

	const customerSummary = hasSummary ? (metrics.customers ?? null) : null;

	const inventorySummary = hasSummary ? (metrics.inventory ?? null) : null;

	const deliveredOrders = metrics.orders?.deliveredOrders ?? null;

	/* ----------------------------------------------
       4.8. Dashboard Layout
       ---------------------------------------------- */

	return (
		<Box
			component="section"
			aria-label="Administrator dashboard"
			sx={{
				width: "100%",
				minWidth: 0,
				pb: 4,
			}}
		>
			<Stack
				spacing={{
					xs: 2,
					sm: 3,
				}}
			>
				{/* Dashboard Heading */}

				<DashboardHeading
					loading={dashboard.loading}
					refreshing={dashboard.refreshing}
					onRefresh={handleRefresh}
				/>

				{/* Dashboard Filters */}

				<DashboardFilters filterState={filterState} dashboard={dashboard} />

				{/* Dashboard Request State */}

				<DashboardRequestState dashboard={dashboard}>
					<Stack
						spacing={{ xs: 3, md: 4 }}
						sx={{
							width: "100%",
							minWidth: 0,
						}}
					>
						{/* 1. Existing KPI Overview */}

						<DashboardOverview
							summaryResponse={summaryResponse}
							loading={dashboard.loading}
							refreshing={dashboard.refreshing}
							lastUpdated={dashboard.lastUpdated}
							filters={filterState.filters}
						/>

						<Divider />

						{/* 2. Financial and Order Analytics */}

						<FinancialOrderCharts
							financialTrend={[]}
							orderTrend={[]}
							orderStatus={[]}
							deliveredOrders={deliveredOrders}
							eligibleOrders={null}
							granularity={chartGranularity}
							granularityDisabled={true}
							loading={dashboard.loading}
							errors={{
								financialTrend: "Financial trend data is not connected.",
								orderTrend: "Order trend mapping requires verification.",
								orderStatus: "Order status mapping requires verification.",
								orderCompletion: "Eligible order count requires verification.",
							}}
							onRetry={handleRefresh}
						/>

						<Divider />

						{/* 3. Customer and Inventory Analytics */}

						<CustomerInventoryCharts
							customerTrend={[]}
							customerSummary={customerSummary}
							inventorySummary={inventorySummary}
							granularity={chartGranularity}
							loading={dashboard.loading}
							errors={{
								customerTrend: "Customer trend data is not connected.",
							}}
							onRetry={handleRefresh}
						/>

						<Divider />

						{/* 4. Product and Category Analytics */}

						<ProductCategoryCharts
							products={[]}
							categories={[]}
							loading={dashboard.loading}
							errors={{
								products: "Product analytics data is not connected.",
								categories: "Category analytics data is not connected.",
							}}
							onRetry={handleRefresh}
						/>

						{/* Dashboard Footer */}

						<Typography
							variant="caption"
							color="text.secondary"
							textAlign="center"
							sx={{ py: 2 }}
						>
							PrismTech Administrator Analytics | Version 4.0.0
						</Typography>
					</Stack>
				</DashboardRequestState>
			</Stack>
		</Box>
	);
}
