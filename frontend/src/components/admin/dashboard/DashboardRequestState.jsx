import {
	Alert,
	Box,
	Button,
	Card,
	CardContent,
	LinearProgress,
	Skeleton,
	Stack,
	Typography,
} from "@mui/material";

export default function DashboardRequestState({ dashboard, children }) {
	const { data, error, loading, refreshing, retry } = dashboard;

	if (loading && !data) {
		return (
			<Box role="status" aria-label="Loading dashboard" aria-busy="true">
				<Box
					sx={{
						display: "grid",
						gridTemplateColumns: {
							xs: "1fr",
							sm: "repeat(2, 1fr)",
							xl: "repeat(4, 1fr)",
						},
						gap: 2,
					}}
				>
					{Array.from({ length: 4 }, (_, index) => (
						<Card key={index}>
							<CardContent>
								<Skeleton width="60%" />

								<Skeleton variant="text" height={50} width="75%" />

								<Skeleton width="90%" />
							</CardContent>
						</Card>
					))}
				</Box>

				<Card sx={{ mt: 3 }}>
					<CardContent>
						<Skeleton width="35%" />

						<Skeleton variant="rounded" height={280} />
					</CardContent>
				</Card>
			</Box>
		);
	}

	if (error && !data) {
		return (
			<Alert
				severity="error"
				action={
					<Button color="inherit" onClick={retry}>
						Retry
					</Button>
				}
			>
				{error}
			</Alert>
		);
	}

	if (!data) {
		return (
			<Card>
				<CardContent>
					<Stack spacing={2}>
						<Typography fontWeight={600}>
							Dashboard data is unavailable.
						</Typography>

						<Button
							variant="outlined"
							onClick={retry}
							sx={{ alignSelf: "flex-start" }}
						>
							Load Dashboard
						</Button>
					</Stack>
				</CardContent>
			</Card>
		);
	}

	return (
		<Stack spacing={2} aria-busy={refreshing}>
			{refreshing && <LinearProgress aria-label="Refreshing dashboard" />}

			{error && (
				<Alert
					severity="warning"
					action={
						<Button color="inherit" onClick={retry}>
							Retry
						</Button>
					}
				>
					Refresh failed. Displaying the last successful dashboard snapshot.{" "}
					{error}
				</Alert>
			)}

			{children}
		</Stack>
	);
}
