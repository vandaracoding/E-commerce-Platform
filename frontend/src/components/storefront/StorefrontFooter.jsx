import React from "react";

import {
	Box,
	Container,
	Divider,
	Link as MuiLink,
	Stack,
	Typography,
} from "@mui/material";

import { Link } from "react-router-dom";

function FooterLink({ to, children }) {
	return (
		<MuiLink
			component={Link}
			to={to}
			underline="hover"
			sx={{
				color: "#cbd5e1",
				fontSize: "0.9rem",
				width: "fit-content",
			}}
		>
			{children}
		</MuiLink>
	);
}

export default function StorefrontFooter({ categories = [] }) {
	return (
		<Box
			component="footer"
			sx={{
				bgcolor: "#17152e",
				color: "white",
				mt: "auto",
				pt: 6,
				pb: 3,
			}}
		>
			<Container maxWidth="xl">
				<Box
					sx={{
						display: "grid",
						gridTemplateColumns: {
							xs: "1fr",
							sm: "repeat(2, minmax(0, 1fr))",
							md: "1.5fr 1fr 1fr 1fr",
						},
						gap: 4,
					}}
				>
					<Stack spacing={2}>
						<Typography variant="h5" fontWeight={900}>
							◈ PrismTech
						</Typography>

						<Typography
							variant="body2"
							sx={{
								color: "#cbd5e1",
								maxWidth: 300,
								lineHeight: 1.8,
							}}
						>
							Discover electronics and accessories for your everyday digital
							life.
						</Typography>
					</Stack>

					<Stack spacing={1.5}>
						<Typography fontWeight={800}>Shop</Typography>

						<FooterLink to="/">All products</FooterLink>

						{categories.slice(0, 6).map((category) => (
							<FooterLink key={category.Id} to={`/?category=${category.Id}`}>
								{category.Name}
							</FooterLink>
						))}
					</Stack>

					<Stack spacing={1.5}>
						<Typography fontWeight={800}>My account</Typography>

						<FooterLink to="/orders">My orders</FooterLink>

						<FooterLink to="/wishlist">My wishlist</FooterLink>

						<FooterLink to="/cart">Shopping cart</FooterLink>
					</Stack>

					<Stack spacing={1.5}>
						<Typography fontWeight={800}>Account assistance</Typography>

						<FooterLink to="/login">Sign in</FooterLink>

						<FooterLink to="/register">Create account</FooterLink>

						<FooterLink to="/forgot">Forgot password</FooterLink>
					</Stack>
				</Box>

				<Divider
					sx={{
						my: 4,
						borderColor: "rgba(255,255,255,.15)",
					}}
				/>

				<Typography variant="body2" sx={{ color: "#94a3b8" }}>
					© {new Date().getFullYear()} PrismTech. All rights reserved.
				</Typography>
			</Container>
		</Box>
	);
}
