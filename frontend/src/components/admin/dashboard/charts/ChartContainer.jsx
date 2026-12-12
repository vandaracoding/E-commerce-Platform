import {
	Box,
	Card,
	CardContent,
	Divider,
	Stack,
	Typography,
} from "@mui/material";

import ChartSkeleton from "./ChartSkeleton";
import ChartEmptyState from "./ChartEmptyState";
import ChartErrorState from "./ChartErrorState";

export default function ChartContainer({
	title,
	subtitle,
	action,
	children,
	loading = false,
	error = null,
	empty = false,
	emptyMessage,
	onRetry,
	height = 320,
	footer,
	sx,
}) {
	return (
		<Card
			variant="outlined"
			sx={{
				height: "100%",
				minWidth: 0,
				borderRadius: 3,
				...sx,
			}}
		>
			<CardContent
				sx={{
					p: {
						xs: 2,
						sm: 3,
					},
				}}
			>
				<Stack spacing={2}>
					<Stack
						direction={{
							xs: "column",
							sm: "row",
						}}
						alignItems={{
							xs: "flex-start",
							sm: "center",
						}}
						justifyContent="space-between"
						spacing={1.5}
					>
						<Box sx={{ minWidth: 0 }}>
							<Typography component="h2" variant="h6" fontWeight={700}>
								{title}
							</Typography>

							{subtitle && (
								<Typography
									variant="body2"
									color="text.secondary"
									sx={{ mt: 0.5 }}
								>
									{subtitle}
								</Typography>
							)}
						</Box>

						{action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
					</Stack>

					<Divider />

					<Box
						sx={{
							width: "100%",
							minWidth: 0,
						}}
					>
						{loading ? (
							<ChartSkeleton height={height} />
						) : error ? (
							<ChartErrorState
								message={typeof error === "string" ? error : undefined}
								onRetry={onRetry}
								height={height}
							/>
						) : empty ? (
							<ChartEmptyState message={emptyMessage} height={height} />
						) : (
							children
						)}
					</Box>

					{footer && (
						<>
							<Divider />

							<Box>{footer}</Box>
						</>
					)}
				</Stack>
			</CardContent>
		</Card>
	);
}
