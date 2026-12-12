import { Alert, Button, Stack, Typography } from "@mui/material";

import RefreshIcon from "@mui/icons-material/Refresh";

export default function ChartErrorState({
	message = "Unable to load chart data.",
	onRetry,
	height = 320,
}) {
	return (
		<Stack
			alignItems="center"
			justifyContent="center"
			sx={{
				minHeight: height,
				px: 2,
			}}
		>
			<Alert
				severity="error"
				sx={{
					width: "100%",
					maxWidth: 480,
				}}
			>
				<Typography variant="subtitle2" fontWeight={600}>
					Chart unavailable
				</Typography>

				<Typography variant="body2">{message}</Typography>

				{typeof onRetry === "function" && (
					<Button
						size="small"
						color="inherit"
						startIcon={<RefreshIcon />}
						onClick={onRetry}
						sx={{ mt: 1 }}
					>
						Try again
					</Button>
				)}
			</Alert>
		</Stack>
	);
}
