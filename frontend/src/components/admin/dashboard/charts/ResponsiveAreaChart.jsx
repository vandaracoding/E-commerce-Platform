import { useId } from "react";

import { Box, useTheme } from "@mui/material";

import {
	ResponsiveContainer,
	AreaChart,
	Area,
	CartesianGrid,
	XAxis,
	YAxis,
	Tooltip,
} from "recharts";

import ChartTooltip from "./ChartTooltip";
import ChartLegend from "./ChartLegend";

export default function ResponsiveAreaChart({
	data = [],
	series = [],
	xKey = "date",
	height = 320,
	xFormatter = (value) => value,
	yFormatter = (value) => value,
	valueFormatter = (value) => String(value ?? "—"),
	showLegend = true,
}) {
	const theme = useTheme();

	const chartId = useId().replace(/[^a-zA-Z0-9_-]/g, "");

	return (
		<Box sx={{ width: "100%", minWidth: 0 }}>
			{showLegend && (
				<ChartLegend
					items={series.map((item) => ({
						key: item.dataKey,
						name: item.name,
						color: item.color,
					}))}
				/>
			)}

			<Box
				sx={{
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
					<AreaChart
						data={data}
						margin={{
							top: 15,
							right: 16,
							left: 0,
							bottom: 5,
						}}
					>
						<defs>
							{series.map((item, index) => (
								<linearGradient
									key={item.dataKey}
									id={`${chartId}-area-${index}`}
									x1="0"
									y1="0"
									x2="0"
									y2="1"
								>
									<stop
										offset="0%"
										stopColor={item.color ?? theme.palette.primary.main}
										stopOpacity={0.35}
									/>

									<stop
										offset="100%"
										stopColor={item.color ?? theme.palette.primary.main}
										stopOpacity={0.02}
									/>
								</linearGradient>
							))}
						</defs>

						<CartesianGrid
							strokeDasharray="3 3"
							vertical={false}
							stroke={theme.palette.divider}
						/>

						<XAxis
							dataKey={xKey}
							tickFormatter={xFormatter}
							tick={{
								fill: theme.palette.text.secondary,
								fontSize: 12,
							}}
							tickLine={false}
							axisLine={false}
							minTickGap={24}
						/>

						<YAxis
							tickFormatter={yFormatter}
							tick={{
								fill: theme.palette.text.secondary,
								fontSize: 11,
							}}
							tickLine={false}
							axisLine={false}
							width={60}
						/>

						<Tooltip
							filterNull={false}
							content={
								<ChartTooltip
									labelFormatter={xFormatter}
									valueFormatter={valueFormatter}
								/>
							}
						/>

						{series.map((item, index) => (
							<Area
								key={item.dataKey}
								type="linear"
								dataKey={item.dataKey}
								name={item.name}
								stroke={item.color ?? theme.palette.primary.main}
								strokeWidth={2.5}
								fill={`url(#${chartId}-area-${index})`}
								dot={data.length === 1}
								connectNulls={false}
								isAnimationActive={false}
							/>
						))}
					</AreaChart>
				</ResponsiveContainer>
			</Box>
		</Box>
	);
}
