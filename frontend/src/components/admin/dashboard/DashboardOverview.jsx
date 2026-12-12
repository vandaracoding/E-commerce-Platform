import { useMemo } from "react";

import {
	Alert,
	Box,
	Button,
	Chip,
	Divider,
	Stack,
	Typography,
} from "@mui/material";

import { Link } from "react-router-dom";

import KpiSection from "./KpiSection.jsx";

import KPI_SECTIONS from "../../../constants/dashboardKpis.js";

import normalizeDashboardSummary from "../../../utils/dashboardMetrics.js";

import { formatLastUpdated } from "../../../utils/dashboardFormatters.js";

export default function DashboardOverview({
	summaryResponse,
	loading = false,
	refreshing = false,
	lastUpdated = null,
	filters = {},
}) {
	const metrics = useMemo(
		() => normalizeDashboardSummary(summaryResponse),
		[summaryResponse],
	);

	const hasSummary =
		summaryResponse?.data !== null && summaryResponse?.data !== undefined;

	const hasPeriod = Boolean(filters.startDate && filters.endDate);

	const periodLabel = hasPeriod
		? `${filters.startDate} to ${filters.endDate}`
		: "Selected reporting period";

	const hasInventoryAlert =
		(metrics.inventory.lowStockProducts ?? 0) > 0 ||
		(metrics.inventory.outOfStockProducts ?? 0) > 0;

	return (
		<Stack spacing={{ xs: 3, md: 4 }}>
			<Box
				sx={{
					p: { xs: 2, sm: 2.5 },
					border: 1,
					borderColor: "divider",
					borderRadius: 3,
					bgcolor: "background.paper",
				}}
			>
				<Stack
					direction={{
						xs: "column",
						md: "row",
					}}
					justifyContent="space-between"
					alignItems={{
						xs: "flex-start",
						md: "center",
					}}
					spacing={1.5}
				>
					<Box>
						<Typography variant="caption" color="text.secondary">
							Reporting period
						</Typography>

						<Typography variant="body2" fontWeight={700}>
							{periodLabel}
						</Typography>
					</Box>

					<Stack
						direction="row"
						alignItems="center"
						flexWrap="wrap"
						useFlexGap
						spacing={1}
					>
						<Chip size="small" label="USD" variant="outlined" />

						{refreshing && (
							<Chip
								size="small"
								label="Refreshing"
								color="info"
								variant="outlined"
							/>
						)}

						<Typography variant="caption" color="text.secondary">
							Last updated: {formatLastUpdated(lastUpdated)}
						</Typography>
					</Stack>
				</Stack>
			</Box>

			{!loading && !hasSummary && (
				<Alert severity="info">
					Dashboard summary is unavailable. Apply your filters or retry the
					request.
				</Alert>
			)}

			{KPI_SECTIONS.map((section, index) => (
				<Box key={section.id}>
					{index > 0 && <Divider sx={{ mb: 4 }} />}

					<KpiSection
						section={section}
						values={metrics[section.id]}
						loading={loading}
					/>
				</Box>
			))}

			{!loading && hasSummary && hasInventoryAlert && (
				<Alert
					severity="warning"
					action={
						<Button
							component={Link}
							to="/admin/inventory"
							color="inherit"
							size="small"
						>
							View inventory
						</Button>
					}
				>
					Some products require inventory attention. Review low-stock and
					out-of-stock products.
				</Alert>
			)}

			<Typography variant="caption" color="text.secondary">
				Financial and order metrics use the applied reporting period. Inventory
				metrics represent the current stock snapshot. Missing values are
				displayed as a dash.
			</Typography>
		</Stack>
	);
}
