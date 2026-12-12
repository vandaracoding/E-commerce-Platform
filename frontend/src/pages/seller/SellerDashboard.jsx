import { useEffect, useState } from "react";

import {
	Alert,
	Box,
	Button,
	Card,
	CardContent,
	Chip,
	CircularProgress,
	Stack,
	Typography,
} from "@mui/material";

import { Link } from "react-router-dom";

import useAuth from "../../hooks/useAuth.js";

import sellerService from "../../services/sellerService.js";

import { getApiError } from "../../services/api.js";

import AdminIcon from "../../components/admin/AdminIcon.jsx";

function StatCard({ title, value, description, icon, color }) {
	return (
		<Card sx={{ height: "100%" }}>
			<CardContent sx={{ p: 3 }}>
				<Stack
					direction="row"
					justifyContent="space-between"
					alignItems="flex-start"
					spacing={2}
				>
					<Box>
						<Typography variant="body2" color="text.secondary" fontWeight={600}>
							{title}
						</Typography>

						<Typography variant="h4" fontWeight={800} sx={{ my: 1 }}>
							{value.toLocaleString()}
						</Typography>
					</Box>

					<Box
						sx={{
							width: 46,
							height: 46,
							borderRadius: 2,
							bgcolor: `${color}15`,
							color,
							display: "grid",
							placeItems: "center",
							flexShrink: 0,
						}}
					>
						<AdminIcon name={icon} />
					</Box>
				</Stack>

				<Typography variant="caption" color="text.secondary">
					{description}
				</Typography>
			</CardContent>
		</Card>
	);
}

export default function SellerDashboard() {
	const { user } = useAuth();

	const [data, setData] = useState(null);

	const [loading, setLoading] = useState(true);

	const [error, setError] = useState("");

	const [refreshKey, setRefreshKey] = useState(0);

	useEffect(() => {
		const controller = new AbortController();

		let active = true;

		async function loadDashboard() {
			setLoading(true);
			setError("");
			setData(null);

			try {
				const result = await sellerService.getDashboard({
					signal: controller.signal,
				});

				if (active) {
					setData(result);
				}
			} catch (error) {
				if (active && !controller.signal.aborted) {
					setError(getApiError(error));
				}
			} finally {
				if (active) {
					setLoading(false);
				}
			}
		}

		void loadDashboard();

		return () => {
			active = false;
			controller.abort();
		};
	}, [user?.Id, refreshKey]);

	const refresh = () => {
		setRefreshKey((previous) => previous + 1);
	};

	const stats = data?.stats;

	const cards = stats
		? [
				{
					title: "Active Products",
					value: stats.activeProducts,
					description: "Your active catalog products",
					icon: "products",
					color: "#5945e8",
				},
				{
					title: "In Stock",
					value: stats.inStock,
					description: "Stock above minimum level",
					icon: "inventory",
					color: "#15803d",
				},
				{
					title: "Low Stock",
					value: stats.lowStock,
					description: "Positive stock at or below minimum",
					icon: "inventory",
					color: "#d97706",
				},
				{
					title: "Out of Stock",
					value: stats.outOfStock,
					description: "Products with zero available units",
					icon: "products",
					color: "#dc2626",
				},
			]
		: [];

	return (
		<Box>
			{/* Page heading */}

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
				spacing={2}
				sx={{ mb: 3 }}
			>
				<Box>
					<Typography variant="h4" fontWeight={800} gutterBottom>
						Seller Dashboard
					</Typography>

					<Typography color="text.secondary">
						Monitor your products and stock availability.
					</Typography>
				</Box>

				<Button variant="outlined" onClick={refresh} disabled={loading}>
					{loading ? "Loading..." : "Refresh Dashboard"}
				</Button>
			</Stack>

			{/* Welcome banner */}

			<Card
				sx={{
					mb: 4,
					color: "#ffffff",
					background: "linear-gradient(120deg, #5945e8, #4030b8)",
					border: 0,
				}}
			>
				<CardContent
					sx={{
						p: {
							xs: 3,
							md: 4,
						},
					}}
				>
					<Stack
						direction={{
							xs: "column",
							md: "row",
						}}
						justifyContent="space-between"
						alignItems={{
							xs: "flex-start",
							md: "center",
						}}
						spacing={3}
					>
						<Box>
							<Typography
								variant="h4"
								fontWeight={800}
								gutterBottom
								sx={{
									fontSize: {
										xs: 24,
										md: 32,
									},
								}}
							>
								Welcome back, {user?.Name || "Seller"}!
							</Typography>

							<Typography
								sx={{
									color: "#e4dfff",
									maxWidth: 600,
								}}
							>
								Manage your own product catalog and monitor product availability
								from one workspace.
							</Typography>
						</Box>

						<Button
							component={Link}
							to="/seller/products"
							variant="contained"
							endIcon={<AdminIcon name="arrowRight" />}
							sx={{
								bgcolor: "#ffffff",
								color: "primary.main",
								flexShrink: 0,

								"&:hover": {
									bgcolor: "#f0edff",
								},
							}}
						>
							Manage My Products
						</Button>
					</Stack>
				</CardContent>
			</Card>

			{/* Loading state */}

			{loading && (
				<Stack
					alignItems="center"
					justifyContent="center"
					spacing={2}
					sx={{ minHeight: 220 }}
				>
					<CircularProgress />

					<Typography color="text.secondary">
						Loading your product statistics...
					</Typography>
				</Stack>
			)}

			{/* Error state */}

			{!loading && error && (
				<Alert
					severity="error"
					sx={{ mb: 3 }}
					action={
						<Button color="inherit" size="small" onClick={refresh}>
							Retry
						</Button>
					}
				>
					{error}
				</Alert>
			)}

			{/* Successful response */}

			{!loading && !error && stats && (
				<>
					<Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
						Product Overview
					</Typography>

					<Box
						sx={{
							display: "grid",
							gridTemplateColumns: {
								xs: "1fr",
								sm: "repeat(2, minmax(0, 1fr))",
								xl: "repeat(4, minmax(0, 1fr))",
							},
							gap: 3,
							mb: 3,
						}}
					>
						{cards.map((card) => (
							<StatCard key={card.title} {...card} />
						))}
					</Box>

					{/* Total units */}

					<Card sx={{ mb: 3 }}>
						<CardContent sx={{ p: 3 }}>
							<Stack
								direction="row"
								alignItems="center"
								justifyContent="space-between"
								spacing={2}
							>
								<Box>
									<Typography variant="h6" fontWeight={700}>
										Total Stock Units
									</Typography>

									<Typography variant="body2" color="text.secondary">
										Across your active products
									</Typography>
								</Box>

								<Typography variant="h4" fontWeight={800} color="primary.main">
									{stats.totalUnits.toLocaleString()}
								</Typography>
							</Stack>
						</CardContent>
					</Card>

					{/* Empty state */}

					{stats.activeProducts === 0 && (
						<Alert severity="info" sx={{ mb: 3 }}>
							You do not have any active products yet. Open My Products to
							create your first product.
						</Alert>
					)}

					{/* Stock warning */}

					{stats.lowStock > 0 && (
						<Alert severity="warning" sx={{ mb: 3 }}>
							{stats.lowStock} product(s) have reached their minimum stock
							level.
						</Alert>
					)}

					{stats.outOfStock > 0 && (
						<Alert severity="warning" sx={{ mb: 3 }}>
							{stats.outOfStock} product(s) are out of stock.
						</Alert>
					)}
				</>
			)}

			{/* Management module */}

			<Card>
				<CardContent sx={{ p: 3 }}>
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
						spacing={2}
					>
						<Stack direction="row" alignItems="center" spacing={2}>
							<Box
								sx={{
									width: 48,
									height: 48,
									bgcolor: "#5945e815",
									color: "primary.main",
									borderRadius: 2,
									display: "grid",
									placeItems: "center",
									flexShrink: 0,
								}}
							>
								<AdminIcon name="products" />
							</Box>

							<Box>
								<Typography variant="h6" fontWeight={700}>
									My Products
								</Typography>

								<Typography variant="body2" color="text.secondary">
									Create, edit and manage your product catalog.
								</Typography>
							</Box>
						</Stack>

						<Button
							component={Link}
							to="/seller/products"
							variant="outlined"
							endIcon={<AdminIcon name="arrowRight" />}
						>
							Open Products
						</Button>
					</Stack>
				</CardContent>
			</Card>

			{/* Permission information */}

			<Alert severity="info" sx={{ mt: 3 }}>
				Stock movements are managed by administrators. Contact an administrator
				when your products require stock replenishment.
			</Alert>

			<Chip
				label="Seller workspace"
				variant="outlined"
				color="primary"
				size="small"
				sx={{ mt: 2 }}
			/>
		</Box>
	);
}
