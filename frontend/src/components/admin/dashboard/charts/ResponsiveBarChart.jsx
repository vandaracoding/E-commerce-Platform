import { Box, useTheme } from "@mui/material";

import {
	ResponsiveContainer,
	BarChart,
	Bar,
	CartesianGrid,
	XAxis,
	YAxis,
	Tooltip,
} from "recharts";

import ChartTooltip from "./ChartTooltip";
import ChartLegend from "./ChartLegend";

export default function ResponsiveBarChart({
	data = [],
	series = [],
	xKey = "date",
	height = 320,
	horizontal = false,
	xFormatter = (value) => value,
	yFormatter = (value) => value,
	valueFormatter = (value) => String(value ?? "—"),
	showLegend = true,
}) {
	const theme = useTheme();

	const tickStyle = {
		fill: theme.palette.text.secondary,
		fontSize: 11,
	};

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
						xs: horizontal ? height : Math.min(height, 260),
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
					<BarChart
						data={data}
						layout={horizontal ? "vertical" : "horizontal"}
						margin={{
							top: 10,
							right: 16,
							left: 0,
							bottom: 5,
						}}
						barCategoryGap="25%"
					>
						<CartesianGrid
							strokeDasharray="3 3"
							vertical={horizontal}
							horizontal={!horizontal}
							stroke={theme.palette.divider}
						/>

						{horizontal ? (
							<>
								<XAxis
									type="number"
									tickFormatter={yFormatter}
									tick={tickStyle}
									tickLine={false}
									axisLine={false}
								/>

								<YAxis
									type="category"
									dataKey={xKey}
									tickFormatter={xFormatter}
									tick={tickStyle}
									tickLine={false}
									axisLine={false}
									width={110}
								/>
							</>
						) : (
							<>
								<XAxis
									type="category"
									dataKey={xKey}
									tickFormatter={xFormatter}
									tick={tickStyle}
									tickLine={false}
									axisLine={false}
									minTickGap={24}
								/>

								<YAxis
									type="number"
									tickFormatter={yFormatter}
									tick={tickStyle}
									tickLine={false}
									axisLine={false}
									width={65}
								/>
							</>
						)}

						<Tooltip
							filterNull={false}
							cursor={{
								fill: theme.palette.action.hover,
							}}
							content={
								<ChartTooltip
									labelFormatter={xFormatter}
									valueFormatter={valueFormatter}
								/>
							}
						/>

						{series.map((item) => (
							<Bar
								key={item.dataKey}
								dataKey={item.dataKey}
								name={item.name}
								fill={item.color ?? theme.palette.primary.main}
								stackId={item.stackId}
								radius={
									item.stackId ? 0 : horizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]
								}
								maxBarSize={48}
								isAnimationActive={false}
							/>
						))}
					</BarChart>
				</ResponsiveContainer>
			</Box>
		</Box>
	);
}
