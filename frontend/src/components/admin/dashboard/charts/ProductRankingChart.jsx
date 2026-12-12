import { useMemo, useState } from "react";

import { Box, Stack, TextField, MenuItem, Typography } from "@mui/material";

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
	RANKING_METRIC,
	RANKING_LIMITS,
	normalizeProductData,
	rankAnalyticsData,
	prepareAnalyticsData,
} from "../../../../utils/productCategoryChartData";

const integerFormatter = new Intl.NumberFormat("en-US", {
	maximumFractionDigits: 0,
});

const currencyFormatter = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
});

export default function ProductRankingChart({
	data = [],
	loading = false,
	error = null,
	onRetry,
}) {
	const [metric, setMetric] = useState(RANKING_METRIC.QUANTITY);

	const [limit, setLimit] = useState(5);

	const result = useMemo(
		() =>
			prepareAnalyticsData(() =>
				rankAnalyticsData(normalizeProductData(data), metric, limit),
			),
		[data, metric, limit],
	);

	const isCurrency = metric === RANKING_METRIC.ORDER_VALUE;

	const formatValue = (value) =>
		isCurrency
			? currencyFormatter.format(value)
			: integerFormatter.format(value);

	const metricLabel = isCurrency ? "Order value" : "Quantity sold";

	const height = Math.max(280, result.data.length * 42 + 60);

	return (
		<Stack spacing={2} sx={{ minWidth: 0 }}>
			<Stack
				direction={{
					xs: "column",
					sm: "row",
				}}
				spacing={2}
			>
				<TextField
					select
					size="small"
					label="Ranking metric"
					value={metric}
					onChange={(event) => setMetric(event.target.value)}
					fullWidth
				>
					<MenuItem value={RANKING_METRIC.QUANTITY}>Quantity sold</MenuItem>

					<MenuItem value={RANKING_METRIC.ORDER_VALUE}>Order value</MenuItem>
				</TextField>

				<TextField
					select
					size="small"
					label="Display"
					value={limit}
					onChange={(event) => setLimit(Number(event.target.value))}
					sx={{
						minWidth: 120,
					}}
				>
					{RANKING_LIMITS.map((item) => (
						<MenuItem key={item} value={item}>
							Top {item}
						</MenuItem>
					))}
				</TextField>
			</Stack>

			<ChartContainer
				title="Top-performing products"
				subtitle={`Ranked by ${metricLabel.toLowerCase()}`}
				loading={loading}
				error={error || result.error}
				empty={result.data.length === 0}
				emptyMessage="No product performance data is available."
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
								tickFormatter={formatValue}
								allowDecimals={isCurrency}
								tick={{ fontSize: 11 }}
							/>

							<YAxis
								type="category"
								dataKey="id"
								width={120}
								tick={{ fontSize: 11 }}
								tickFormatter={(id) => {
									const product = result.data.find((item) => item.id === id);

									return product?.name ?? id;
								}}
							/>

							<Tooltip
								formatter={(value) => [formatValue(value), metricLabel]}
								labelFormatter={(id) => {
									const product = result.data.find((item) => item.id === id);

									return product?.name ?? id;
								}}
							/>

							<Bar
								dataKey="value"
								fill={isCurrency ? "#0EA5E9" : "#6366F1"}
								radius={[0, 6, 6, 0]}
								maxBarSize={28}
								isAnimationActive={false}
							/>
						</BarChart>
					</ResponsiveContainer>
				</Box>

				<Typography variant="caption" color="text.secondary">
					Showing {result.data.length} products. Order value does not represent
					collected payments.
				</Typography>
			</ChartContainer>
		</Stack>
	);
}
