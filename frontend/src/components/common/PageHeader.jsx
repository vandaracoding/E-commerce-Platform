import React from "react";

import { Box, Stack, Typography } from "@mui/material";

export default function PageHeader({ title, subtitle, actions }) {
	return (
		<Stack
			direction={{ xs: "column", sm: "row" }}
			alignItems={{ xs: "stretch", sm: "center" }}
			justifyContent="space-between"
			spacing={2}
			mb={3}
		>
			<Box sx={{ minWidth: 0 }}>
				<Typography
					component="h1"
					variant="h4"
					fontWeight={800}
					sx={{ overflowWrap: "anywhere" }}
				>
					{title}
				</Typography>

				{subtitle && (
					<Typography color="text.secondary" mt={0.5}>
						{subtitle}
					</Typography>
				)}
			</Box>

			{actions && (
				<Stack direction="row" flexWrap="wrap" gap={1}>
					{actions}
				</Stack>
			)}
		</Stack>
	);
}
