import { Box, Stack, Typography } from "@mui/material";

export default function ChartLegend({
	items = [],
	showValues = false,
	valueFormatter = (value) => String(value ?? "—"),
}) {
	if (!Array.isArray(items) || items.length === 0) {
		return null;
	}

	return (
		<Stack
			direction="row"
			flexWrap="wrap"
			useFlexGap
			gap={2}
			justifyContent="center"
			sx={{ py: 1 }}
		>
			{items.map((item, index) => (
				<Stack
					key={item.key ?? item.name ?? index}
					direction="row"
					alignItems="center"
					spacing={0.75}
				>
					<Box
						aria-hidden="true"
						sx={{
							width: 10,
							height: 10,
							borderRadius: "50%",
							backgroundColor: item.color ?? "grey.500",
							flexShrink: 0,
						}}
					/>

					<Typography variant="caption" color="text.secondary">
						{item.name}
					</Typography>

					{showValues && (
						<Typography variant="caption" fontWeight={700}>
							{valueFormatter(item.value)}
						</Typography>
					)}
				</Stack>
			))}
		</Stack>
	);
}
