import { useMemo } from "react";

import {
	CHART_GRANULARITY,
	FINANCIAL_CHART_COLORS,
} from "../../../../constants/dashboardCharts";

import {
	hasChartData,
	formatChartDate,
} from "../../../../utils/dashboardChartData";

import {
	formatChartCurrency,
	formatCompactCurrency,
} from "../../../../utils/dashboardChartFormatters";

import ChartContainer from "./ChartContainer";
import ResponsiveLineChart from "./ResponsiveLineChart";

const FINANCIAL_SERIES = [
	{
		dataKey: "orderValue",
		name: "Total order value",
		color: FINANCIAL_CHART_COLORS.orderValue,
	},
	{
		dataKey: "deliveredOrderValue",
		name: "Delivered order value",
		color: FINANCIAL_CHART_COLORS.deliveredOrderValue,
	},
	{
		dataKey: "paidAmount",
		name: "Recorded paid amount",
		color: FINANCIAL_CHART_COLORS.paidAmount,
	},
	{
		dataKey: "pendingPaymentAmount",
		name: "Pending payment amount",
		color: FINANCIAL_CHART_COLORS.pendingPaymentAmount,
		dash: "5 5",
	},
];

export default function FinancialTrendChart({
	data = [],
	granularity = CHART_GRANULARITY.DAILY,
	loading = false,
	error = null,
	onRetry,
	height = 340,
}) {
	const series = useMemo(
		() => FINANCIAL_SERIES.filter((item) => hasChartData(data, [item.dataKey])),
		[data],
	);

	const empty = series.length === 0;

	const dateFormatter = (value) => formatChartDate(value, granularity);

	return (
		<ChartContainer
			title="Financial performance"
			subtitle="Order values and recorded payments in USD"
			loading={loading}
			error={error}
			empty={empty}
			emptyMessage="No financial trend data is available for the selected period."
			onRetry={onRetry}
			height={height}
		>
			<ResponsiveLineChart
				data={data}
				series={series}
				xKey="date"
				height={height}
				xFormatter={dateFormatter}
				yFormatter={formatCompactCurrency}
				valueFormatter={formatChartCurrency}
				showLegend
			/>
		</ChartContainer>
	);
}
