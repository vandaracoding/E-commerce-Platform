import { Box, Stack, Typography, Chip } from "@mui/material";

import { CHART_GRANULARITY } from "../../../../constants/dashboardCharts";

import CustomerTrendChart from "./CustomerTrendChart";
import CustomerActivityChart from "./CustomerActivityChart";
import InventoryHealthChart from "./InventoryHealthChart";
import InventoryStockChart from "./InventoryStockChart";

export default function CustomerInventoryCharts({
	customerTrend = [],
	customerSummary = null,
	inventorySummary = null,

	granularity = CHART_GRANULARITY.DAILY,

	loading = false,
	errors = {},
	onRetry,
}) {
	return (
		<Stack
			component="section"
			aria-label="Customer and inventory analytics"
			spacing={4}
			sx={{
				width: "100%",
				minWidth: 0,
			}}
		>
			{/* Customer analytics section */}

			<Stack spacing={2}>
				<Box>
					<Typography variant="h5" component="h2" fontWeight={700}>
						Customer analytics
					</Typography>

					<Typography variant="body2" color="text.secondary">
						Monitor customer growth and engagement during the selected reporting
						period.
					</Typography>
				</Box>

				<Box
					sx={{
						display: "grid",
						gridTemplateColumns: {
							xs: "minmax(0, 1fr)",
							lg: "minmax(0, 2fr) minmax(0, 1fr)",
						},
						gap: 3,
						alignItems: "stretch",
					}}
				>
					<CustomerTrendChart
						data={customerTrend}
						granularity={granularity}
						loading={loading}
						error={errors?.customerTrend}
						onRetry={onRetry}
					/>

					<CustomerActivityChart
						summary={customerSummary}
						loading={loading}
						error={errors?.customerSummary}
						onRetry={onRetry}
					/>
				</Box>
			</Stack>

			{/* Inventory analytics section */}

			<Stack spacing={2}>
				<Stack
					direction={{
						xs: "column",
						sm: "row",
					}}
					alignItems={{
						xs: "flex-start",
						sm: "center",
					}}
					justifyContent="space-between"
					spacing={2}
				>
					<Box>
						<Typography variant="h5" component="h2" fontWeight={700}>
							Inventory analytics
						</Typography>

						<Typography variant="body2" color="text.secondary">
							Monitor product availability and stock health.
						</Typography>
					</Box>

					<Chip
						label="Current inventory snapshot"
						size="small"
						variant="outlined"
					/>
				</Stack>

				<Box
					sx={{
						display: "grid",
						gridTemplateColumns: {
							xs: "minmax(0, 1fr)",
							lg: "repeat(2, minmax(0, 1fr))",
						},
						gap: 3,
						alignItems: "stretch",
					}}
				>
					<InventoryHealthChart
						summary={inventorySummary}
						loading={loading}
						error={errors?.inventorySummary}
						onRetry={onRetry}
					/>

					<InventoryStockChart
						summary={inventorySummary}
						loading={loading}
						error={errors?.inventorySummary}
						onRetry={onRetry}
					/>
				</Box>
			</Stack>
		</Stack>
	);
}
