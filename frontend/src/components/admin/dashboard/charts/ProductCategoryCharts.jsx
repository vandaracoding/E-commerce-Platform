import { Box, Stack, Typography } from "@mui/material";

import ProductRankingChart from "./ProductRankingChart";

import CategoryPerformanceChart from "./CategoryPerformanceChart";

import CategoryOrderValueChart from "./CategoryOrderValueChart";

export default function ProductCategoryCharts({
	products = [],
	categories = [],
	loading = false,
	errors = {},
	onRetry,
}) {
	return (
		<Stack
			component="section"
			aria-label="Product and category analytics"
			spacing={3}
			sx={{
				width: "100%",
				minWidth: 0,
			}}
		>
			<Box>
				<Typography variant="h5" component="h2" fontWeight={700}>
					Product and category analytics
				</Typography>

				<Typography variant="body2" color="text.secondary">
					Monitor product performance and category contributions during the
					selected reporting period.
				</Typography>
			</Box>

			<ProductRankingChart
				data={products}
				loading={loading}
				error={errors?.products}
				onRetry={onRetry}
			/>

			<Box
				sx={{
					display: "grid",
					gridTemplateColumns: {
						xs: "minmax(0, 1fr)",
						lg: "repeat(2, minmax(0, 1fr))",
					},
					alignItems: "start",
					gap: 3,
				}}
			>
				<CategoryPerformanceChart
					data={categories}
					loading={loading}
					error={errors?.categories}
					onRetry={onRetry}
				/>

				<CategoryOrderValueChart
					data={categories}
					loading={loading}
					error={errors?.categories}
					onRetry={onRetry}
				/>
			</Box>
		</Stack>
	);
}
