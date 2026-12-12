import { Alert, Box, Button, Stack, Typography } from "@mui/material";

import SvgIcon from "@mui/material/SvgIcon";

// Dashboard hooks
import useDashboardFilters from "../../hooks/useDashboardFilters.js";
import useAdminDashboard from "../../hooks/useAdminDashboard.js";

// Dashboard components
import DashboardFilters from "./dashboard/DashboardFilters.jsx";
import DashboardRequestState from "./dashboard/DashboardRequestState.jsx";
import DashboardOverview from "./dashboard/DashboardOverview.jsx";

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
   3. Main Administrator Dashboard
   ================================================== */

export default function AdminDashboard() {
	/* ----------------------------------------------
       3.1. Dashboard Filter State
       ---------------------------------------------- */

	const filterState = useDashboardFilters();

	/* ----------------------------------------------
       3.2. Dashboard API State
       ---------------------------------------------- */

	const dashboard = useAdminDashboard(filterState.filters);

	/* ----------------------------------------------
       3.3. Administrator Access Validation
       ---------------------------------------------- */

	if (!dashboard.isAdmin) {
		return <Alert severity="error">Administrator access is required.</Alert>;
	}

	/* ----------------------------------------------
       3.4. Manual Refresh Handler
       ---------------------------------------------- */

	const handleRefresh = () => {
		dashboard.refresh();
	};

	/* ----------------------------------------------
       3.5. Dashboard Layout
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
					{/* Dashboard KPI Overview */}

					<DashboardOverview
						summaryResponse={dashboard.data?.summary}
						loading={dashboard.loading}
						refreshing={dashboard.refreshing}
						lastUpdated={dashboard.lastUpdated}
						filters={filterState.filters}
					/>
				</DashboardRequestState>
			</Stack>
		</Box>
	);
}
