import { Box, useTheme } from "@mui/material";

import {
	ResponsiveContainer,
	LineChart,
	Line,
	CartesianGrid,
	XAxis,
	YAxis,
	Tooltip,
} from "recharts";

import ChartTooltip from "./ChartTooltip";
import ChartLegend from "./ChartLegend";

export default function ResponsiveLineChart({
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
					<LineChart
						data={data}
						margin={{
							top: 15,
							right: 16,
							left: 0,
							bottom: 5,
						}}
					>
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
							width={75}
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

						{series.map((item) => (
							<Line
								key={item.dataKey}
								type="linear"
								dataKey={item.dataKey}
								name={item.name}
								stroke={item.color ?? theme.palette.primary.main}
								strokeWidth={2.5}
								strokeDasharray={item.dash}
								dot={data.length === 1}
								activeDot={{ r: 5 }}
								connectNulls={false}
								isAnimationActive={false}
							/>
						))}
					</LineChart>
				</ResponsiveContainer>
			</Box>
		</Box>
	);
}
