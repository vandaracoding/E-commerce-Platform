import { useMemo } from "react";

import {
	buildDonutData,
	getOrderStatusColor,
	hasDonutData,
} from "../../../../utils/dashboardChartData";

import { formatChartInteger } from "../../../../utils/dashboardChartFormatters";

import ChartContainer from "./ChartContainer";
import ResponsiveDonutChart from "./ResponsiveDonutChart";

export default function OrderStatusChart({
	data = [],
	loading = false,
	error = null,
	onRetry,
	height = 280,
}) {
	const chartData = useMemo(() => {
		if (data === null || !Array.isArray(data)) {
			return null;
		}

		return buildDonutData(data, {
			nameKey: "status",
			valueKey: "count",
			colorResolver: getOrderStatusColor,
		});
	}, [data]);

	const chartError =
		error || (chartData === null ? "Invalid order status data." : null);

	return (
		<ChartContainer
			title="Order status distribution"
			subtitle="Breakdown of orders by status"
			loading={loading}
			error={chartError}
			empty={!hasDonutData(chartData)}
			emptyMessage="No order statuses are available for the selected period."
			onRetry={onRetry}
			height={height}
		>
			<ResponsiveDonutChart
				data={chartData ?? []}
				centerLabel="Total orders"
				valueFormatter={formatChartInteger}
				height={height}
				showLegend
			/>
		</ChartContainer>
	);
}
