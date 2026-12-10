import React from "react";

import { Box, Button, Container, Stack } from "@mui/material";

import { Link, useLocation } from "react-router-dom";

export default function StorefrontNavigation({ categories = [] }) {
	const location = useLocation();

	const activeCategory =
		location.pathname === "/"
			? new URLSearchParams(location.search).get("category") || ""
			: null;

	return (
		<Box
			component="nav"
			aria-label="Product categories"
			sx={{
				bgcolor: "background.paper",
				borderBottom: "1px solid",
				borderColor: "divider",
				display: {
					xs: "none",
					md: "block",
				},
			}}
		>
			<Container maxWidth="xl">
				<Stack
					direction="row"
					spacing={1}
					sx={{
						py: 1,
						overflowX: "auto",
					}}
				>
					<Button
						component={Link}
						to="/"
						variant={activeCategory === "" ? "contained" : "text"}
						sx={{ flexShrink: 0 }}
					>
						All products
					</Button>

					{categories.map((category) => (
						<Button
							key={category.Id}
							component={Link}
							to={`/?category=${category.Id}`}
							variant={
								activeCategory === String(category.Id) ? "contained" : "text"
							}
							sx={{
								flexShrink: 0,
								whiteSpace: "nowrap",
							}}
						>
							{category.Name}
						</Button>
					))}
				</Stack>
			</Container>
		</Box>
	);
}
