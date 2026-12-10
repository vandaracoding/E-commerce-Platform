import React from "react";

import { Box, Button, Chip, Stack, Typography } from "@mui/material";

export default function HeroSection() {
	function exploreProducts() {
		document.getElementById("storefront-products")?.scrollIntoView({
			behavior: "smooth",
			block: "start",
		});
	}

	return (
		<Box
			component="section"
			sx={{
				position: "relative",
				overflow: "hidden",
				borderRadius: 4,
				color: "white",
				background:
					"linear-gradient(120deg, #17152e 15%, #342575 65%, #5945e8 100%)",
				p: { xs: 3, sm: 5, md: 7 },
			}}
		>
			<Box
				sx={{
					display: "grid",
					gridTemplateColumns: {
						xs: "1fr",
						md: "1.2fr 1fr",
					},
					alignItems: "center",
					gap: 4,
				}}
			>
				<Stack spacing={2.5} alignItems="flex-start">
					<Chip
						label="PRISMTECH COLLECTION"
						sx={{
							bgcolor: "rgba(255,255,255,.12)",
							color: "white",
							fontWeight: 700,
						}}
					/>

					<Typography
						component="h1"
						fontWeight={900}
						sx={{
							fontSize: {
								xs: "2.3rem",
								sm: "3rem",
								md: "3.8rem",
							},
							lineHeight: 1.12,
							letterSpacing: "-0.035em",
						}}
					>
						Upgrade your digital life.
					</Typography>

					<Typography
						sx={{
							color: "#e0dcff",
							maxWidth: 500,
							lineHeight: 1.8,
						}}
					>
						Explore electronics and accessories built for work, play and
						everything in between.
					</Typography>

					<Button
						variant="contained"
						size="large"
						onClick={exploreProducts}
						sx={{
							bgcolor: "white",
							color: "#342575",
							"&:hover": {
								bgcolor: "#e8e5ff",
							},
						}}
					>
						Explore products →
					</Button>
				</Stack>

				<Box
					sx={{
						width: "100%",
						maxWidth: 460,
						mx: "auto",
					}}
				>
					<svg viewBox="0 0 440 320" width="100%" aria-hidden="true">
						<circle cx="220" cy="160" r="145" fill="#ffffff" opacity=".07" />

						<circle cx="220" cy="160" r="115" fill="#ffffff" opacity=".06" />

						<rect
							x="45"
							y="45"
							width="305"
							height="205"
							rx="14"
							fill="#a5a0cf"
						/>

						<rect
							x="56"
							y="56"
							width="283"
							height="180"
							rx="6"
							fill="#17152e"
						/>

						<path d="M56 210 L205 56 H339 V115 L200 236 H56 Z" fill="#5945e8" />

						<path d="M25 250 H370 L350 268 H45 Z" fill="#ddd9f7" />

						<rect
							x="295"
							y="128"
							width="100"
							height="174"
							rx="18"
							fill="#17152e"
							stroke="#d6d0ff"
							strokeWidth="4"
						/>

						<rect
							x="303"
							y="139"
							width="84"
							height="150"
							rx="12"
							fill="#8172f5"
						/>

						<circle cx="345" cy="295" r="3" fill="#ffffff" />
					</svg>
				</Box>
			</Box>
		</Box>
	);
}
