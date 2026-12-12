import { Box, LinearProgress, Stack, Typography } from "@mui/material";

import {
	calculateOrderCompletionRate,
	toChartNumber,
} from "../../../../utils/dashboardChartData";

import {
	formatChartInteger,
	formatChartPercentage,
} from "../../../../utils/dashboardChartFormatters";

import ChartContainer from "./ChartContainer";

export default function OrderCompletionRate({
	deliveredOrders = null,
	eligibleOrders = null,
	loading = false,
	error = null,
	onRetry,
}) {
	const delivered = toChartNumber(deliveredOrders);
	const eligible = toChartNumber(eligibleOrders);

	const rate = calculateOrderCompletionRate(delivered, eligible);

	const invalidCounts =
		(delivered !== null && (delivered < 0 || !Number.isInteger(delivered))) ||
		(eligible !== null && (eligible < 0 || !Number.isInteger(eligible))) ||
		(delivered !== null && eligible !== null && delivered > eligible);

	const chartError =
		error || (invalidCounts ? "Order counts are inconsistent." : null);

	return (
		<ChartContainer
			title="Order completion rate"
			subtitle="Delivered orders relative to eligible orders"
			loading={loading}
			error={chartError}
			empty={rate === null}
			emptyMessage="Completion rate cannot be calculated for this period."
			onRetry={onRetry}
			height={140}
		>
			<Stack spacing={2}>
				<Typography variant="h3" color="success.main" fontWeight={700}>
					{formatChartPercentage(rate)}
				</Typography>

				<LinearProgress
					variant="determinate"
					value={rate ?? 0}
					color="success"
					aria-label="Order completion rate"
					sx={{
						height: 12,
						borderRadius: 8,
						backgroundColor: "action.hover",
						"& .MuiLinearProgress-bar": {
							borderRadius: 8,
						},
					}}
				/>

				<Box
					sx={{
						display: "grid",
						gridTemplateColumns: {
							xs: "1fr",
							sm: "repeat(2, 1fr)",
						},
						gap: 2,
					}}
				>
					<Box>
						<Typography variant="caption" color="text.secondary">
							Delivered orders
						</Typography>

						<Typography variant="h6" fontWeight={700}>
							{formatChartInteger(delivered)}
						</Typography>
					</Box>

					<Box>
						<Typography variant="caption" color="text.secondary">
							Eligible orders
						</Typography>

						<Typography variant="h6" fontWeight={700}>
							{formatChartInteger(eligible)}
						</Typography>
					</Box>
				</Box>
			</Stack>
		</ChartContainer>
	);
}
