import React, { useState } from "react";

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

const formatMoney = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
});

export default function ProductCard({ product }) {
	const [failedImage, setFailedImage] = useState(null);

	const inStock = Number(product.Stock) > 0;

	const showImage = product.ImageUrl && failedImage !== product.ImageUrl;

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
				sx={{
					height: { xs: 180, md: 220 },
					bgcolor: "#f5f4fa",
					display: "grid",
					placeItems: "center",
					p: 3,
					textDecoration: "none",
				}}
			>
				{showImage ? (
					<Box
						component="img"
						src={product.ImageUrl}
						alt={product.Name}
						loading="lazy"
						onError={() => setFailedImage(product.ImageUrl)}
						sx={{
							width: "100%",
							height: "100%",
							maxHeight: {
								xs: 130,
								md: 170,
							},
							objectFit: "contain",
						}}
					/>
				) : (
					<Typography variant="h2" color="text.secondary">
						◈
					</Typography>
				)}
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

				<Typography variant="h6" fontWeight={900} color="primary.main">
					{formatMoney.format(Number(product.Price))}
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
						fullWidth
						size="small"
					>
						View details
					</Button>

					<AddToCartButton product={product} />
				</Stack>
			</CardContent>
		</Card>
	);
}
