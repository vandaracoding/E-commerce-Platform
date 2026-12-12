import { Box, Stack, Typography } from "@mui/material";

import { CHART_GRANULARITY } from "../../../../constants/dashboardCharts";

import FinancialTrendChart from "./FinancialTrendChart";
import OrderTrendChart from "./OrderTrendChart";
import OrderStatusChart from "./OrderStatusChart";
import OrderCompletionRate from "./OrderCompletionRate";
import TrendGranularity from "./TrendGranularity";

export default function FinancialOrderCharts({
	financialTrend = [],
	orderTrend = [],
	orderStatus = [],
	deliveredOrders = null,
	eligibleOrders = null,

	granularity = CHART_GRANULARITY.DAILY,
	onGranularityChange,
	granularityDisabled = false,

	loading = false,
	errors = {},
	onRetry,
}) {
	return (
		<Stack
			spacing={3}
			component="section"
			aria-label="Financial and order analytics"
			sx={{
				width: "100%",
				minWidth: 0,
			}}
		>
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
						Financial and order analytics
					</Typography>

					<Typography variant="body2" color="text.secondary">
						Monitor financial performance and order activity.
					</Typography>
				</Box>

				<TrendGranularity
					value={granularity}
					onChange={onGranularityChange}
					disabled={
						loading ||
						granularityDisabled ||
						typeof onGranularityChange !== "function"
					}
				/>
			</Stack>

			<FinancialTrendChart
				data={financialTrend}
				granularity={granularity}
				loading={loading}
				error={errors?.financialTrend}
				onRetry={onRetry}
			/>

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
				<OrderTrendChart
					data={orderTrend}
					granularity={granularity}
					loading={loading}
					error={errors?.orderTrend}
					onRetry={onRetry}
				/>

				<OrderStatusChart
					data={orderStatus}
					loading={loading}
					error={errors?.orderStatus}
					onRetry={onRetry}
				/>
			</Box>

			<OrderCompletionRate
				deliveredOrders={deliveredOrders}
				eligibleOrders={eligibleOrders}
				loading={loading}
				error={errors?.orderCompletion}
				onRetry={onRetry}
			/>
		</Stack>
	);
}
