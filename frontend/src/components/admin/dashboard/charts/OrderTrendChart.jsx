import { useMemo } from "react";

import {
	CHART_GRANULARITY,
	CHART_COLORS,
} from "../../../../constants/dashboardCharts";

import {
	hasChartData,
	formatChartDate,
} from "../../../../utils/dashboardChartData";

import {
	formatChartInteger,
	formatCompactNumber,
} from "../../../../utils/dashboardChartFormatters";

import ChartContainer from "./ChartContainer";
import ResponsiveBarChart from "./ResponsiveBarChart";

const ORDER_SERIES = [
	{
		dataKey: "totalOrders",
		name: "Total orders",
		color: CHART_COLORS.primary,
	},
	{
		dataKey: "deliveredOrders",
		name: "Delivered orders",
		color: CHART_COLORS.success,
	},
	{
		dataKey: "pendingOrders",
		name: "Pending orders",
		color: CHART_COLORS.warning,
	},
	{
		dataKey: "cancelledOrders",
		name: "Cancelled orders",
		color: CHART_COLORS.error,
	},
];

export default function OrderTrendChart({
	data = [],
	granularity = CHART_GRANULARITY.DAILY,
	loading = false,
	error = null,
	onRetry,
	height = 320,
}) {
	const series = useMemo(
		() => ORDER_SERIES.filter((item) => hasChartData(data, [item.dataKey])),
		[data],
	);

	const dateFormatter = (value) => formatChartDate(value, granularity);

	return (
		<ChartContainer
			title="Order volume"
			subtitle="Order activity during the selected reporting period"
			loading={loading}
			error={error}
			empty={series.length === 0}
			emptyMessage="No order trend data is available."
			onRetry={onRetry}
			height={height}
		>
			<ResponsiveBarChart
				data={data}
				series={series}
				xKey="date"
				height={height}
				xFormatter={dateFormatter}
				yFormatter={formatCompactNumber}
				valueFormatter={formatChartInteger}
				showLegend
			/>
		</ChartContainer>
	);
}
