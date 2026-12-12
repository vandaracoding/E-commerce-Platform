import {
	Box,
	Card,
	CardContent,
	Skeleton,
	Stack,
	Typography,
} from "@mui/material";

import { alpha, useTheme } from "@mui/material/styles";

import KpiIcon from "./KpiIcon.jsx";

import {
	formatMetric,
	toMetricNumber,
} from "../../../utils/dashboardFormatters.js";

export default function KpiCard({
	label,
	value,
	format = "number",
	icon = "chart",
	tone = "primary",
	description = "",
	loading = false,
}) {
	const theme = useTheme();

	const color = theme.palette[tone]?.main ?? theme.palette.primary.main;

	const unavailable = toMetricNumber(value) === null;

	return (
		<Card
			variant="outlined"
			aria-busy={loading}
			sx={{
				height: "100%",
				minWidth: 0,
				borderRadius: 3,
				borderColor: "divider",
				boxShadow: "none",
				transition: "box-shadow 180ms ease, border-color 180ms ease",
				"&:hover": {
					borderColor: alpha(color, 0.4),
					boxShadow: `0 6px 20px ${alpha(color, 0.08)}`,
				},
			}}
		>
			<CardContent
				sx={{
					p: { xs: 2, sm: 2.5 },
					height: "100%",
					"&:last-child": {
						pb: { xs: 2, sm: 2.5 },
					},
				}}
			>
				<Stack spacing={2} sx={{ height: "100%" }}>
					<Stack
						direction="row"
						justifyContent="space-between"
						alignItems="flex-start"
						spacing={1}
					>
						<Typography
							variant="body2"
							color="text.secondary"
							fontWeight={600}
							sx={{
								lineHeight: 1.5,
								overflowWrap: "anywhere",
							}}
						>
							{label}
						</Typography>

						<Box
							sx={{
								width: 42,
								height: 42,
								flexShrink: 0,
								display: "grid",
								placeItems: "center",
								borderRadius: 2.5,
								bgcolor: alpha(color, 0.1),
								color,
							}}
						>
							<KpiIcon name={icon} fontSize="small" />
						</Box>
					</Stack>

					{loading ? (
						<Skeleton variant="text" width="75%" height={42} />
					) : (
						<Typography
							component="div"
							sx={{
								fontSize: {
									xs: "1.65rem",
									sm: "1.8rem",
									xl: "2rem",
								},
								fontWeight: 750,
								letterSpacing: "-0.04em",
								lineHeight: 1.2,
								fontVariantNumeric: "tabular-nums",
								overflowWrap: "anywhere",
								color: unavailable ? "text.disabled" : "text.primary",
							}}
						>
							{formatMetric(value, format)}
						</Typography>
					)}

					<Box sx={{ flexGrow: 1 }} />

					{loading ? (
						<Skeleton variant="text" width="90%" />
					) : (
						<Typography
							variant="caption"
							color="text.secondary"
							sx={{ lineHeight: 1.6 }}
						>
							{unavailable ? "Data unavailable" : description}
						</Typography>
					)}
				</Stack>
			</CardContent>
		</Card>
	);
}
