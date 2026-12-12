import { useMemo } from "react";

import { Box } from "@mui/material";

import {
	ResponsiveContainer,
	BarChart,
	Bar,
	CartesianGrid,
	XAxis,
	YAxis,
	Tooltip,
} from "recharts";

import ChartContainer from "./ChartContainer";

import {
	normalizeCategoryData,
	rankAnalyticsData,
	prepareAnalyticsData,
	RANKING_METRIC,
} from "../../../../utils/productCategoryChartData";

const formatter = new Intl.NumberFormat("en-US");

export default function CategoryPerformanceChart({
	data = [],
	loading = false,
	error = null,
	onRetry,
}) {
	const result = useMemo(
		() =>
			prepareAnalyticsData(() =>
				rankAnalyticsData(
					normalizeCategoryData(data),
					RANKING_METRIC.QUANTITY,
					10,
				),
			),
		[data],
	);

	const height = Math.max(300, result.data.length * 38 + 50);

	return (
		<ChartContainer
			title="Top-performing categories"
			subtitle="Top 10 categories by quantity sold"
			loading={loading}
			error={error || result.error}
			empty={result.data.length === 0}
			emptyMessage="No category performance data is available."
			onRetry={onRetry}
			height={height}
		>
			<Box
				sx={{
					width: "100%",
					minWidth: 0,
					height,
				}}
			>
				<ResponsiveContainer width="100%" height="100%">
					<BarChart
						data={result.data}
						layout="vertical"
						margin={{
							top: 10,
							right: 20,
							bottom: 10,
							left: 0,
						}}
					>
						<CartesianGrid
							strokeDasharray="3 3"
							horizontal={false}
							strokeOpacity={0.2}
						/>

						<XAxis
							type="number"
							allowDecimals={false}
							tickFormatter={(value) => formatter.format(value)}
							tick={{ fontSize: 11 }}
						/>

						<YAxis
							type="category"
							dataKey="name"
							width={115}
							tick={{ fontSize: 11 }}
						/>

						<Tooltip
							formatter={(value) => [formatter.format(value), "Quantity sold"]}
						/>

						<Bar
							dataKey="value"
							fill="#16A34A"
							radius={[0, 6, 6, 0]}
							maxBarSize={28}
							isAnimationActive={false}
						/>
					</BarChart>
				</ResponsiveContainer>
			</Box>
		</ChartContainer>
	);
}
