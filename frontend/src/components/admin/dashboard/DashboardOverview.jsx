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

/* ==================================================
   1. Dashboard Overview Component
   ================================================== */

export default function DashboardOverview({
	summaryResponse,
	loading = false,
	refreshing = false,
	lastUpdated = null,
	filters = {},
}) {
	/* ----------------------------------------------
       1.1. Normalize Dashboard Summary
       ---------------------------------------------- */

	const metrics = useMemo(
		() => normalizeDashboardSummary(summaryResponse) ?? {},
		[summaryResponse],
	);

	/* ----------------------------------------------
       1.2. Validate Summary Response
       ---------------------------------------------- */

	const hasSummary =
		summaryResponse?.data !== null && summaryResponse?.data !== undefined;

	/* ----------------------------------------------
       1.3. Reporting Period
       ---------------------------------------------- */

	const startDate = filters?.startDate;
	const endDate = filters?.endDate;

	const hasPeriod = Boolean(startDate && endDate);

	const periodLabel = hasPeriod
		? `${startDate} to ${endDate}`
		: "Selected reporting period";

	/* ----------------------------------------------
       1.4. Inventory Alert Validation
       ---------------------------------------------- */

	const hasInventoryAlert =
		(metrics?.inventory?.lowStockProducts ?? 0) > 0 ||
		(metrics?.inventory?.outOfStockProducts ?? 0) > 0;

	/* ----------------------------------------------
       1.5. Dashboard Layout
       ---------------------------------------------- */

	return (
		<Stack
			spacing={{
				xs: 3,
				md: 4,
			}}
			sx={{
				width: "100%",
				minWidth: 0,
			}}
		>
			{/* ======================================
                2. Reporting Period and Dashboard Status
                ====================================== */}

			<Box
				sx={{
					p: {
						xs: 2,
						sm: 2.5,
					},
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
					{/* Reporting Period */}

					<Box sx={{ minWidth: 0 }}>
						<Typography variant="caption" color="text.secondary">
							Reporting period
						</Typography>

						<Typography variant="body2" fontWeight={700}>
							{periodLabel}
						</Typography>
					</Box>

					{/* Currency and Refresh Status */}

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
							Last updated:{" "}
							{lastUpdated ? formatLastUpdated(lastUpdated) : "Not loaded"}
						</Typography>
					</Stack>
				</Stack>
			</Box>

			{/* ======================================
                3. Summary Unavailable Message
                ====================================== */}

			{!loading && !hasSummary && (
				<Alert severity="info">
					Dashboard summary is unavailable. Apply your filters or retry the
					request.
				</Alert>
			)}

			{/* ======================================
                4. Dashboard KPI Sections
                ====================================== */}

			{KPI_SECTIONS.map((section, index) => (
				<Box
					key={section.id}
					sx={{
						width: "100%",
						minWidth: 0,
					}}
				>
					{index > 0 && (
						<Divider
							sx={{
								mb: {
									xs: 3,
									md: 4,
								},
							}}
						/>
					)}

					<KpiSection
						section={section}
						values={metrics?.[section.id] ?? {}}
						loading={loading}
					/>
				</Box>
			))}

			{/* ======================================
                5. Inventory Warning
                ====================================== */}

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

			{/* ======================================
                6. Dashboard Reporting Notes
                ====================================== */}

			<Typography
				variant="caption"
				color="text.secondary"
				sx={{
					lineHeight: 1.7,
				}}
			>
				Financial and order metrics use the applied reporting period. Inventory
				metrics represent the current stock snapshot. Missing values are
				displayed as a dash.
			</Typography>
		</Stack>
	);
}
