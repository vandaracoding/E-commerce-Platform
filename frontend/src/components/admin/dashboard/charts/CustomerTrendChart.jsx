import { useMemo } from "react";

import { CHART_GRANULARITY } from "../../../../constants/dashboardCharts";

import {
	hasChartData,
	formatChartDate,
} from "../../../../utils/dashboardChartData";

import {
	formatChartInteger,
	formatCompactNumber,
} from "../../../../utils/dashboardChartFormatters";

import {
	CUSTOMER_COLORS,
	toValidCount,
} from "../../../../utils/customerInventoryChartData";

import ChartContainer from "./ChartContainer";
import ResponsiveAreaChart from "./ResponsiveAreaChart";

const CUSTOMER_SERIES = [
	{
		dataKey: "newCustomers",
		name: "New customer registrations",
		color: CUSTOMER_COLORS.newCustomers,
	},
];

export default function CustomerTrendChart({
	data = [],
	granularity = CHART_GRANULARITY.DAILY,
	loading = false,
	error = null,
	onRetry,
	height = 320,
}) {
	const chartData = useMemo(() => {
		if (!Array.isArray(data)) {
			return [];
		}

		return data.map((item) => ({
			...item,
			newCustomers: toValidCount(item.newCustomers),
		}));
	}, [data]);

	const empty = !hasChartData(chartData, ["newCustomers"]);

	const chartError =
		error || (!Array.isArray(data) ? "Invalid customer trend data." : null);

	return (
		<ChartContainer
			title="Customer registration trend"
			subtitle="New customers during the selected reporting period"
			loading={loading}
			error={chartError}
			empty={empty}
			emptyMessage="No customer registration data is available."
			onRetry={onRetry}
			height={height}
		>
			<ResponsiveAreaChart
				data={chartData}
				series={CUSTOMER_SERIES}
				xKey="date"
				height={height}
				xFormatter={(value) => formatChartDate(value, granularity)}
				yFormatter={formatCompactNumber}
				valueFormatter={formatChartInteger}
				showLegend
			/>
		</ChartContainer>
	);
}
