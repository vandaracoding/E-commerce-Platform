import React, { useState } from "react";

import { Box, Typography } from "@mui/material";

export default function ProductImage({
	product,
	height = 220,
	padding = 3,
	lazy = true,
}) {
	const [failedImage, setFailedImage] = useState(null);

	const imageUrl = product?.ImageUrl;

	const showImage = Boolean(imageUrl) && failedImage !== imageUrl;

	return (
		<Box
			sx={{
				height,
				p: padding,
				bgcolor: "#f5f4fa",
				display: "grid",
				placeItems: "center",
				overflow: "hidden",
			}}
		>
			{showImage ? (
				<Box
					component="img"
					src={imageUrl}
					alt={product?.Name || "Product image"}
					loading={lazy ? "lazy" : "eager"}
					onError={() => setFailedImage(imageUrl)}
					sx={{
						width: "100%",
						height: "100%",
						minHeight: 0,
						objectFit: "contain",
					}}
				/>
			) : (
				<Typography
					variant="h2"
					color="text.secondary"
					aria-label="Product image unavailable"
				>
					◈
				</Typography>
			)}
		</Box>
	);
}
