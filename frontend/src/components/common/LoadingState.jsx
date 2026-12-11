import React from "react";

import { Box, CircularProgress, Stack, Typography } from "@mui/material";

export default function LoadingState({
	message = "Loading...",
	minHeight = 220,
}) {
	return (
		<Box
			role="status"
			aria-live="polite"
			sx={{
				minHeight,
				display: "grid",
				placeItems: "center",
				p: 3,
			}}
		>
			<Stack spacing={2} alignItems="center">
				<CircularProgress size={36} />

				<Typography color="text.secondary">{message}</Typography>
			</Stack>
		</Box>
	);
}
