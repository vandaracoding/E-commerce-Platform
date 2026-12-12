import React, { useEffect, useState } from "react";

import { Alert, Box, Container } from "@mui/material";

import { Outlet } from "react-router-dom";

import useAuth from "../hooks/useAuth.js";

import storefrontService from "../services/storefrontService.js";

import StorefrontHeader from "../components/storefront/StorefrontHeader.jsx";

import StorefrontNavigation from "../components/storefront/StorefrontNavigation.jsx";

import StorefrontFooter from "../components/storefront/StorefrontFooter.jsx";

export default function StorefrontLayout() {
	const { notice, clearNotice } = useAuth();

	const [categories, setCategories] = useState([]);
	const [brands, setBrands] = useState([]);
	const [taxonomyError, setTaxonomyError] = useState("");

	useEffect(() => {
		const controller = new AbortController();

		async function loadTaxonomy() {
			const results = await Promise.allSettled([
				storefrontService.getCategories(controller.signal),
				storefrontService.getBrands(controller.signal),
			]);

			if (controller.signal.aborted) return;

			const [categoryResult, brandResult] = results;

			if (categoryResult.status === "fulfilled") {
				setCategories(categoryResult.value);
			}

			if (brandResult.status === "fulfilled") {
				setBrands(brandResult.value);
			}

			if (
				categoryResult.status === "rejected" ||
				brandResult.status === "rejected"
			) {
				setTaxonomyError(
					"Some browsing filters are unavailable. " +
						"You can still explore products.",
				);
			}
		}

		void loadTaxonomy();

		return () => controller.abort();
	}, []);

	return (
		<Box
			sx={{
				minHeight: "100vh",
				display: "flex",
				flexDirection: "column",
				bgcolor: "background.default",
			}}
		>
			<StorefrontHeader categories={categories} />

			<StorefrontNavigation categories={categories} />

			<Container
				component="main"
				maxWidth="xl"
				sx={{
					flex: 1,
					py: { xs: 2, md: 4 },
				}}
			>
				{notice && (
					<Alert severity="warning" onClose={clearNotice} sx={{ mb: 2 }}>
						{notice}
					</Alert>
				)}

				{taxonomyError && (
					<Alert severity="warning" sx={{ mb: 2 }}>
						{taxonomyError}
					</Alert>
				)}

				<Outlet
					context={{
						categories,
						brands,
					}}
				/>
			</Container>

			<StorefrontFooter categories={categories} />
		</Box>
	);
}
