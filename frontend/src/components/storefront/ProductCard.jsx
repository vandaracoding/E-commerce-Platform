import React from "react";

import {
	Box,
	Button,
	Card,
	CardContent,
	Chip,
	Stack,
	Typography,
} from "@mui/material";

import { Link } from "react-router-dom";

import { AddToCartButton } from "../Cart.jsx";

import { WishlistToggleButton } from "../Wishlist.jsx";

import ProductImage from "../common/ProductImage.jsx";

import { formatCurrency } from "../../utils/formatters.js";

export default function ProductCard({ product }) {
	const inStock = Number(product.Stock) > 0;

	return (
		<Card
			sx={{
				position: "relative",
				display: "flex",
				flexDirection: "column",
				height: "100%",
				minWidth: 0,
				overflow: "hidden",
				transition: "transform .2s, box-shadow .2s",
				"&:hover": {
					transform: "translateY(-3px)",
					boxShadow: "0 12px 30px rgba(23,21,46,.12)",
				},
			}}
		>
			<Box
				sx={{
					position: "absolute",
					top: 10,
					right: 10,
					zIndex: 1,
					bgcolor: "white",
					borderRadius: "50%",
				}}
			>
				<WishlistToggleButton product={product} />
			</Box>

			<Chip
				size="small"
				label={inStock ? "In stock" : "Out of stock"}
				color={inStock ? "success" : "default"}
				sx={{
					position: "absolute",
					top: 14,
					left: 10,
					zIndex: 1,
				}}
			/>

			<Box
				component={Link}
				to={`/products/${product.Id}`}
				aria-label={`View ${product.Name}`}
				sx={{ textDecoration: "none" }}
			>
				<ProductImage product={product} height={{ xs: 180, md: 220 }} />
			</Box>

			<CardContent
				sx={{
					display: "flex",
					flexDirection: "column",
					flex: 1,
					gap: 1,
				}}
			>
				<Typography variant="caption" color="text.secondary" noWrap>
					{[product.Category, product.Brand].filter(Boolean).join(" · ")}
				</Typography>

				<Typography
					component={Link}
					to={`/products/${product.Id}`}
					fontWeight={700}
					sx={{
						color: "text.primary",
						textDecoration: "none",
						minHeight: 48,
						display: "-webkit-box",
						WebkitLineClamp: 2,
						WebkitBoxOrient: "vertical",
						overflow: "hidden",
						overflowWrap: "anywhere",
						"&:hover": {
							color: "primary.main",
						},
					}}
				>
					{product.Name}
				</Typography>

				<Typography variant="h6" color="primary.main" fontWeight={900}>
					{formatCurrency(product.Price)}
				</Typography>

				<Typography
					variant="caption"
					color={inStock ? "success.main" : "text.secondary"}
				>
					{inStock
						? `${product.Stock} units available`
						: "Currently unavailable"}
				</Typography>

				<Stack spacing={0.5} sx={{ mt: "auto" }}>
					<Button
						component={Link}
						to={`/products/${product.Id}`}
						size="small"
						fullWidth
					>
						View details
					</Button>

					<AddToCartButton product={product} />
				</Stack>
			</CardContent>
		</Card>
	);
}
