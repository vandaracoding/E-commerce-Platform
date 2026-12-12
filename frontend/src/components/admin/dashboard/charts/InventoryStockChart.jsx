import { useMemo } from "react";

import { Box, Stack, Typography, LinearProgress } from "@mui/material";

import { buildInventoryStockData } from "../../../../utils/customerInventoryChartData";

import {
	formatChartInteger,
	formatChartPercentage,
} from "../../../../utils/dashboardChartFormatters";

import ChartContainer from "./ChartContainer";

export default function InventoryStockChart({
	summary = null,
	loading = false,
	error = null,
	onRetry,
	height = 380,
}) {
	const result = useMemo(() => buildInventoryStockData(summary), [summary]);

	const total = result.valid ? result.counts.activeProducts : 0;

	const chartError =
		error || (result.reason === "inconsistent" ? result.message : null);

	return (
		<ChartContainer
			title="Stock distribution"
			subtitle="Product counts by inventory classification"
			loading={loading}
			error={chartError}
			empty={!result.valid}
			emptyMessage={result.message || "Stock distribution is unavailable."}
			onRetry={onRetry}
			height={height}
		>
			<Stack spacing={3}>
				{result.data.map((item) => {
					const percentage = total > 0 ? (item.value / total) * 100 : null;

					return (
						<Box key={item.name}>
							<Stack
								direction="row"
								justifyContent="space-between"
								alignItems="center"
								spacing={2}
								sx={{ mb: 1 }}
							>
								<Typography variant="body2" color="text.secondary">
									{item.name}
								</Typography>

								<Typography variant="body2" fontWeight={700}>
									{formatChartInteger(item.value)}
								</Typography>
							</Stack>

							<LinearProgress
								variant="determinate"
								value={percentage ?? 0}
								aria-label={item.name}
								sx={{
									height: 12,
									borderRadius: 6,
									backgroundColor: "action.hover",

									"& .MuiLinearProgress-bar": {
										backgroundColor: item.color,
										borderRadius: 6,
									},
								}}
							/>

							<Typography
								variant="caption"
								color="text.secondary"
								sx={{
									display: "block",
									textAlign: "right",
									mt: 0.5,
								}}
							>
								{formatChartPercentage(percentage)}
							</Typography>
						</Box>
					);
				})}

				<Typography variant="caption" color="text.secondary">
					Categories overlap. In-stock products include healthy-stock and
					low-stock products.
				</Typography>
			</Stack>
		</ChartContainer>
	);
}
