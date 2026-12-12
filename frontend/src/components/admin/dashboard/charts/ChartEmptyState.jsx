import { Stack, Typography } from "@mui/material";

import BarChartOutlinedIcon from "@mui/icons-material/BarChartOutlined";

export default function ChartEmptyState({
	title = "No data available",
	message = "There is no data for the selected reporting period.",
	height = 320,
}) {
	return (
		<Stack
			spacing={1.5}
			alignItems="center"
			justifyContent="center"
			sx={{
				minHeight: height,
				px: 3,
				textAlign: "center",
			}}
		>
			<BarChartOutlinedIcon
				sx={{
					fontSize: 56,
					color: "text.disabled",
				}}
			/>

			<Typography variant="subtitle1" fontWeight={600}>
				{title}
			</Typography>

			<Typography variant="body2" color="text.secondary">
				{message}
			</Typography>
		</Stack>
	);
}
