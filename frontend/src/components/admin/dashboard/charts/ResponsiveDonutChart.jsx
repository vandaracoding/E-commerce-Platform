import { Box, Stack, Typography, useTheme } from "@mui/material";

import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";

import ChartTooltip from "./ChartTooltip";
import ChartLegend from "./ChartLegend";

import { CHART_PALETTE } from "../../../../constants/dashboardCharts";

import {
	addDonutPercentages,
	hasDonutData,
} from "../../../../utils/dashboardChartData";

import ChartEmptyState from "./ChartEmptyState";
import ChartErrorState from "./ChartErrorState";

export default function ResponsiveDonutChart({
	data = [],
	height = 320,
	centerLabel = "Total",
	valueFormatter = (value) => Number(value).toLocaleString("en-US"),
	showLegend = true,
}) {
	const theme = useTheme();

	const validData = addDonutPercentages(data);

	if (validData === null) {
		return (
			<ChartErrorState
				message="The chart contains invalid category values."
				height={height}
			/>
		);
	}

	if (!hasDonutData(validData)) {
		return (
			<ChartEmptyState
				height={height}
				message="No positive category values are available."
			/>
		);
	}

	const chartData = validData.map((item, index) => ({
		...item,
		value: Number(item.value),
		color: item.color ?? CHART_PALETTE[index % CHART_PALETTE.length],
	}));

	const total = chartData.reduce((sum, item) => sum + item.value, 0);

	return (
		<Stack
			spacing={2}
			sx={{
				width: "100%",
				minWidth: 0,
			}}
		>
			<Box
				sx={{
					position: "relative",
					width: "100%",
					height: {
						xs: Math.min(height, 260),
						sm: height,
					},
				}}
			>
				<ResponsiveContainer
					width="100%"
					height="100%"
					minWidth={0}
					debounce={100}
				>
					<PieChart>
						<Pie
							data={chartData}
							dataKey="value"
							nameKey="name"
							cx="50%"
							cy="50%"
							innerRadius="62%"
							outerRadius="86%"
							startAngle={90}
							endAngle={-270}
							paddingAngle={2}
							stroke={theme.palette.background.paper}
							strokeWidth={1}
							isAnimationActive={false}
						>
							{chartData.map((item, index) => (
								<Cell key={`${item.name}-${index}`} fill={item.color} />
							))}
						</Pie>

						<Tooltip
							content={<ChartTooltip valueFormatter={valueFormatter} />}
						/>
					</PieChart>
				</ResponsiveContainer>

				<Stack
					alignItems="center"
					justifyContent="center"
					sx={{
						position: "absolute",
						top: "50%",
						left: "50%",
						transform: "translate(-50%, -50%)",
						pointerEvents: "none",
						maxWidth: "40%",
						textAlign: "center",
					}}
				>
					<Typography
						variant="h5"
						fontWeight={700}
						sx={{
							overflowWrap: "anywhere",
						}}
					>
						{valueFormatter(total)}
					</Typography>

					<Typography variant="caption" color="text.secondary">
						{centerLabel}
					</Typography>
				</Stack>
			</Box>

			{showLegend && (
				<ChartLegend
					items={chartData.map((item) => ({
						name: item.name,
						color: item.color,
						value: item.percentage,
					}))}
					showValues
					valueFormatter={(value) =>
						value === null ? "—" : `${value.toFixed(1)}%`
					}
				/>
			)}
		</Stack>
	);
}
