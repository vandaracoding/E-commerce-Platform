import { Box, Skeleton, Stack } from "@mui/material";

export default function ChartSkeleton({ height = 320 }) {
	return (
		<Stack
			spacing={2}
			sx={{ width: "100%" }}
			role="status"
			aria-label="Loading chart"
		>
			<Stack direction="row" spacing={2}>
				<Skeleton variant="rounded" width={90} height={16} />

				<Skeleton variant="rounded" width={110} height={16} />
			</Stack>

			<Box
				sx={{
					height,
					display: "flex",
					alignItems: "flex-end",
					justifyContent: "space-around",
					gap: 2,
					px: 2,
					pb: 2,
				}}
			>
				{[40, 65, 50, 80, 60, 90, 75].map((value, index) => (
					<Skeleton
						key={index}
						variant="rounded"
						animation="wave"
						sx={{
							flex: 1,
							maxWidth: 45,
							height: `${value}%`,
						}}
					/>
				))}
			</Box>
		</Stack>
	);
}
