import { Box, Paper, Stack, Typography } from "@mui/material";

export default function ChartTooltip({
	active,
	payload,
	label,
	labelFormatter = (value) => String(value ?? ""),
	valueFormatter = (value) => String(value ?? "—"),
}) {
	if (!active || !Array.isArray(payload) || payload.length === 0) {
		return null;
	}

	return (
		<Paper
			elevation={4}
			sx={{
				p: 2,
				minWidth: 180,
				maxWidth: 300,
				borderRadius: 2,
				border: 1,
				borderColor: "divider",
			}}
		>
			<Stack spacing={1}>
				{label !== undefined && label !== null && (
					<Typography variant="subtitle2" fontWeight={700}>
						{labelFormatter(label)}
					</Typography>
				)}

				{payload.map((item, index) => (
					<Stack
						key={`${item.dataKey ?? item.name}-${index}`}
						direction="row"
						alignItems="center"
						justifyContent="space-between"
						spacing={2}
					>
						<Stack direction="row" alignItems="center" spacing={1}>
							<Box
								sx={{
									width: 9,
									height: 9,
									borderRadius: "50%",
									backgroundColor:
										item.color ?? item.payload?.color ?? "grey.500",
								}}
							/>

							<Typography variant="caption" color="text.secondary">
								{item.name}
							</Typography>
						</Stack>

						<Typography variant="body2" fontWeight={600}>
							{valueFormatter(item.value, item)}
						</Typography>
					</Stack>
				))}
			</Stack>
		</Paper>
	);
}
