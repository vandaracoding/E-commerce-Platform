import { Box, Stack, Typography } from "@mui/material";

import KpiCard from "./KpiCard.jsx";
import KpiIcon from "./KpiIcon.jsx";

export default function KpiSection({ section, values = {}, loading = false }) {
	const visibleMetrics = section.metrics.filter(
		(metric) =>
			loading ||
			!metric.optional ||
			(values[metric.key] !== null && values[metric.key] !== undefined),
	);

	return (
		<Box component="section" aria-labelledby={`kpi-section-${section.id}`}>
			<Stack spacing={2.5}>
				<Stack direction="row" alignItems="flex-start" spacing={1.5}>
					<Box
						sx={{
							color: "primary.main",
							mt: 0.5,
						}}
					>
						<KpiIcon name={section.icon} />
					</Box>

					<Box sx={{ minWidth: 0 }}>
						<Typography
							id={`kpi-section-${section.id}`}
							component="h2"
							variant="h6"
							fontWeight={750}
						>
							{section.title}
						</Typography>

						<Typography variant="body2" color="text.secondary">
							{section.description}
						</Typography>
					</Box>
				</Stack>

				<Box
					sx={{
						display: "grid",
						gridTemplateColumns: {
							xs: "minmax(0, 1fr)",
							sm: "repeat(2, minmax(0, 1fr))",
							lg: "repeat(3, minmax(0, 1fr))",
							xl: "repeat(4, minmax(0, 1fr))",
						},
						gap: {
							xs: 1.5,
							sm: 2,
							lg: 2.5,
						},
					}}
				>
					{visibleMetrics.map((metric) => (
						<KpiCard
							key={metric.key}
							label={metric.label}
							value={values[metric.key]}
							format={metric.format}
							icon={metric.icon}
							tone={metric.tone}
							description={metric.description}
							loading={loading}
						/>
					))}
				</Box>
			</Stack>
		</Box>
	);
}
