import { useMemo } from "react";

import { Box, Typography, Paper } from "@mui/material";

import {
	BarChart,
	Bar,
	Cell,
	CartesianGrid,
	XAxis,
	YAxis,
	Tooltip,
	ResponsiveContainer,
} from "recharts";

import { buildCustomerActivityData } from "../../../../utils/customerInventoryChartData";

import {
	formatChartInteger,
	formatCompactNumber,
} from "../../../../utils/dashboardChartFormatters";

import ChartContainer from "./ChartContainer";

function CustomerActivityTooltip({ active, payload }) {
	if (!active || !payload?.length) {
		return null;
	}

	const item = payload[0].payload;

	return (
		<Paper
			elevation={4}
			sx={{
				p: 1.5,
				borderRadius: 2,
			}}
		>
			<Typography variant="body2" color="text.secondary">
				{item.name}
			</Typography>

			<Typography variant="h6" fontWeight={700}>
				{formatChartInteger(item.value)}
			</Typography>
		</Paper>
	);
}

export default function CustomerActivityChart({
	summary = null,
	loading = false,
	error = null,
	onRetry,
	height = 300,
}) {
	const data = useMemo(() => buildCustomerActivityData(summary), [summary]);

	return (
		<ChartContainer
			title="Customer activity"
			subtitle="Available customer engagement metrics"
			loading={loading}
			error={error}
			empty={data.length === 0}
			emptyMessage="Customer activity metrics are unavailable."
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
						data={data}
						layout="vertical"
						margin={{
							top: 10,
							right: 15,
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
							tickFormatter={formatCompactNumber}
							tick={{
								fontSize: 12,
							}}
						/>

						<YAxis
							type="category"
							dataKey="name"
							width={110}
							tick={{
								fontSize: 11,
							}}
						/>

						<Tooltip content={<CustomerActivityTooltip />} />

						<Bar
							dataKey="value"
							radius={[0, 6, 6, 0]}
							maxBarSize={28}
							isAnimationActive={false}
						>
							{data.map((item) => (
								<Cell key={item.name} fill={item.color} />
							))}
						</Bar>
					</BarChart>
				</ResponsiveContainer>
			</Box>
		</ChartContainer>
	);
}
