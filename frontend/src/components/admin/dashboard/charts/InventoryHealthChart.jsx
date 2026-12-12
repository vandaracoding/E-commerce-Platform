import { useMemo } from "react";

import { Box, Stack, Typography, LinearProgress } from "@mui/material";

import {
	buildInventoryHealthData,
	calculateInventoryHealthRate,
} from "../../../../utils/customerInventoryChartData";

import {
	formatChartInteger,
	formatChartPercentage,
} from "../../../../utils/dashboardChartFormatters";

import ChartContainer from "./ChartContainer";
import ResponsiveDonutChart from "./ResponsiveDonutChart";

export default function InventoryHealthChart({
	summary = null,
	loading = false,
	error = null,
	onRetry,
	height = 280,
}) {
	const result = useMemo(() => buildInventoryHealthData(summary), [summary]);

	const healthRate = useMemo(
		() => calculateInventoryHealthRate(summary),
		[summary],
	);

	const chartError =
		error || (result.reason === "inconsistent" ? result.message : null);

	const chartData = result.data.filter((item) => item.value > 0);

	const empty = !result.valid || chartData.length === 0;

	return (
		<ChartContainer
			title="Inventory health"
			subtitle="Current active product stock classification"
			loading={loading}
			error={chartError}
			empty={empty}
			emptyMessage={result.message || "No active inventory is available."}
			onRetry={onRetry}
			height={height + 100}
		>
			<Stack spacing={3}>
				<ResponsiveDonutChart
					data={chartData}
					centerLabel="Active products"
					valueFormatter={formatChartInteger}
					height={height}
					showLegend
				/>

				{healthRate !== null && (
					<Box>
						<Stack
							direction="row"
							justifyContent="space-between"
							alignItems="center"
							spacing={2}
							sx={{ mb: 1 }}
						>
							<Typography variant="body2" color="text.secondary">
								Healthy-stock share
							</Typography>

							<Typography variant="h6" fontWeight={700} color="success.main">
								{formatChartPercentage(healthRate)}
							</Typography>
						</Stack>

						<LinearProgress
							variant="determinate"
							value={healthRate}
							color="success"
							aria-label="Healthy-stock share"
							sx={{
								height: 10,
								borderRadius: 5,
								"& .MuiLinearProgress-bar": {
									borderRadius: 5,
								},
							}}
						/>
					</Box>
				)}
			</Stack>
		</ChartContainer>
	);
}
