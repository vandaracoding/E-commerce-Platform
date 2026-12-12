import { useMemo } from "react";

import { Stack, Typography, Box } from "@mui/material";

import ChartContainer from "./ChartContainer";

import ResponsiveDonutChart from "./ResponsiveDonutChart";

import {
	normalizeCategoryData,
	buildCategoryDistribution,
	prepareAnalyticsData,
} from "../../../../utils/productCategoryChartData";

const currencyFormatter = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
});

export default function CategoryOrderValueChart({
	data = [],
	loading = false,
	error = null,
	onRetry,
	height = 320,
}) {
	const result = useMemo(
		() =>
			prepareAnalyticsData(() => {
				const categories = normalizeCategoryData(data);

				if (categories.some((item) => item.orderValue === null)) {
					throw new Error("Incomplete category order values.");
				}

				return buildCategoryDistribution(categories);
			}),
		[data],
	);

	const total = result.data.reduce((sum, item) => sum + item.value, 0);

	return (
		<ChartContainer
			title="Order value by category"
			subtitle="Contribution to total category order value"
			loading={loading}
			error={error || result.error}
			empty={result.data.length === 0}
			emptyMessage="No positive category order values are available."
			onRetry={onRetry}
			height={height}
		>
			<Stack spacing={2}>
				<Box>
					<Typography variant="body2" color="text.secondary">
						Total category order value
					</Typography>

					<Typography variant="h5" fontWeight={700}>
						{currencyFormatter.format(total)}
					</Typography>
				</Box>

				<ResponsiveDonutChart
					data={result.data}
					centerLabel="Order value"
					valueFormatter={(value) => currencyFormatter.format(value)}
					height={height}
					showLegend
				/>

				<Typography variant="caption" color="text.secondary">
					Order value is not equivalent to recorded paid amount.
				</Typography>
			</Stack>
		</ChartContainer>
	);
}
