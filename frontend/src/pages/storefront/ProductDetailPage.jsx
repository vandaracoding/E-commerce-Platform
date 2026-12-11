import React, { useEffect, useState } from "react";

import {
	Box,
	Breadcrumbs,
	Button,
	Card,
	Chip,
	Divider,
	Link as MuiLink,
	Stack,
	Typography,
} from "@mui/material";

import { Link, useParams } from "react-router-dom";

import productService from "../../services/productService.js";

import { getApiError } from "../../services/api.js";

import { formatCurrency } from "../../utils/formatters.js";

import ProductImage from "../../components/common/ProductImage.jsx";

import LoadingState from "../../components/common/LoadingState.jsx";

import ErrorState from "../../components/common/ErrorState.jsx";

import { AddToCartButton } from "../../components/Cart.jsx";

import { WishlistToggleButton } from "../../components/Wishlist.jsx";

export default function ProductDetailPage() {
	const { id } = useParams();

	const [product, setProduct] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [retry, setRetry] = useState(0);

	useEffect(() => {
		const controller = new AbortController();

		setProduct(null);
		setLoading(true);
		setError("");

		async function loadProduct() {
			try {
				const result = await productService.getById(id, controller.signal);

				if (!controller.signal.aborted) {
					setProduct(result);
				}
			} catch (requestError) {
				if (!controller.signal.aborted) {
					setError(getApiError(requestError));
				}
			} finally {
				if (!controller.signal.aborted) {
					setLoading(false);
				}
			}
		}

		void loadProduct();

		return () => controller.abort();
	}, [id, retry]);

	if (loading) {
		return <LoadingState message="Loading product details..." />;
	}

	if (error || !product) {
		return (
			<Stack spacing={2}>
				<ErrorState
					message={error || "Product not found."}
					onRetry={() => setRetry((value) => value + 1)}
				/>

				<Button component={Link} to="/" sx={{ alignSelf: "flex-start" }}>
					Back to products
				</Button>
			</Stack>
		);
	}

	const inStock = Number(product.Stock) > 0;

	return (
		<Stack spacing={3}>
			<Breadcrumbs aria-label="Product breadcrumb">
				<MuiLink component={Link} to="/" underline="hover">
					Home
				</MuiLink>

				<MuiLink
					component={Link}
					to={product.CategoryId ? `/?category=${product.CategoryId}` : "/"}
					underline="hover"
				>
					{product.Category || "Products"}
				</MuiLink>

				<Typography color="text.primary">{product.Name}</Typography>
			</Breadcrumbs>

			<Card sx={{ p: { xs: 2, md: 4 } }}>
				<Box
					sx={{
						display: "grid",
						gridTemplateColumns: {
							xs: "minmax(0, 1fr)",
							md: "1fr 1fr",
						},
						gap: { xs: 3, md: 5 },
					}}
				>
					<Box
						sx={{
							borderRadius: 3,
							overflow: "hidden",
						}}
					>
						<ProductImage
							product={product}
							height={{
								xs: 260,
								sm: 340,
								md: 420,
							}}
							lazy={false}
						/>
					</Box>

					<Stack spacing={2}>
						<Typography color="text.secondary" variant="body2">
							{[product.Category, product.Brand].filter(Boolean).join(" · ")}
						</Typography>

						<Typography
							component="h1"
							variant="h3"
							fontWeight={800}
							sx={{
								overflowWrap: "anywhere",
								fontSize: {
									xs: "2rem",
									md: "3rem",
								},
							}}
						>
							{product.Name}
						</Typography>

						<Typography color="text.secondary" variant="body2">
							SKU: {product.SKU}
						</Typography>

						<Typography variant="h4" color="primary.main" fontWeight={900}>
							{formatCurrency(product.Price)}
						</Typography>

						<Box>
							<Chip
								label={inStock ? "In stock" : "Out of stock"}
								color={inStock ? "success" : "default"}
							/>
						</Box>

						<Typography color={inStock ? "success.main" : "text.secondary"}>
							{inStock
								? `${product.Stock} units available`
								: "Currently unavailable"}
						</Typography>

						<Divider />

						<Stack direction="row" alignItems="center" spacing={2}>
							<AddToCartButton product={product} />

							<WishlistToggleButton product={product} />
						</Stack>

						<Button component={Link} to="/" variant="outlined">
							Continue shopping
						</Button>
					</Stack>
				</Box>

				<Divider sx={{ my: 4 }} />

				<Typography component="h2" variant="h5" fontWeight={800} mb={2}>
					Product description
				</Typography>

				<Typography
					color="text.secondary"
					sx={{
						whiteSpace: "pre-wrap",
						overflowWrap: "anywhere",
						lineHeight: 1.9,
					}}
				>
					{product.Description || "No description available."}
				</Typography>
			</Card>
		</Stack>
	);
}
