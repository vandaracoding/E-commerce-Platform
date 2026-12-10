import React, { useEffect, useMemo, useState } from "react";

import {
	Alert,
	Box,
	Button,
	Card,
	Chip,
	MenuItem,
	Pagination,
	Skeleton,
	Stack,
	TextField,
	Typography,
} from "@mui/material";

import { useOutletContext, useSearchParams } from "react-router-dom";

import storefrontService from "../../services/storefrontService.js";

import { getApiError } from "../../services/api.js";

import HeroSection from "../../components/storefront/HeroSection.jsx";

import CategoryBrowser from "../../components/storefront/CategoryBrowser.jsx";

import ProductCard from "../../components/storefront/ProductCard.jsx";

import ProductFilters from "../../components/storefront/ProductFilters.jsx";

const PAGE_SIZE = 12;

const EMPTY_FILTERS = {
	search: "",
	category: "",
	brand: "",
	min: "",
	max: "",
	sort: "",
	page: 1,
};

const SORT_OPTIONS = [
	{ value: "", label: "Newest products" },
	{ value: "priceAsc", label: "Price: low to high" },
	{ value: "priceDesc", label: "Price: high to low" },
	{ value: "name", label: "Product name" },
];

function readId(value) {
	return /^\d+$/.test(value || "") &&
		Number.isSafeInteger(Number(value)) &&
		Number(value) > 0
		? value
		: "";
}

function readPrice(value) {
	return value !== null &&
		value.trim() !== "" &&
		Number.isFinite(Number(value)) &&
		Number(value) >= 0
		? value
		: "";
}

function readFilters(params) {
	const requestedPage = Number(params.get("page"));

	const sort = params.get("sort") || "";

	const min = readPrice(params.get("min"));
	const max = readPrice(params.get("max"));

	const invalidRange = min !== "" && max !== "" && Number(min) > Number(max);

	return {
		search: (params.get("search") || "").trim(),
		category: readId(params.get("category")),
		brand: readId(params.get("brand")),
		min: invalidRange ? "" : min,
		max: invalidRange ? "" : max,
		sort: SORT_OPTIONS.some((option) => option.value === sort) ? sort : "",
		page:
			Number.isSafeInteger(requestedPage) && requestedPage > 0
				? requestedPage
				: 1,
	};
}

function scrollToProducts() {
	requestAnimationFrame(() => {
		document.getElementById("storefront-products")?.scrollIntoView({
			behavior: "smooth",
			block: "start",
		});
	});
}

export default function StorefrontHome() {
	const { categories = [], brands = [] } = useOutletContext() || {};

	const [searchParams, setSearchParams] = useSearchParams();

	const filters = useMemo(() => readFilters(searchParams), [searchParams]);

	const [data, setData] = useState({
		rows: [],
		total: 0,
	});

	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [mobileFilters, setMobileFilters] = useState(false);
	const [retryCount, setRetryCount] = useState(0);

	useEffect(() => {
		const controller = new AbortController();

		setLoading(true);
		setError("");

		storefrontService
			.getProducts(filters, controller.signal)
			.then((result) => {
				if (controller.signal.aborted) return;

				if (
					!Array.isArray(result.rows) ||
					!Number.isFinite(Number(result.total))
				) {
					throw new Error("Unexpected product response format.");
				}

				setData({
					rows: result.rows,
					total: Number(result.total),
				});
			})
			.catch((requestError) => {
				if (!controller.signal.aborted) {
					setError(getApiError(requestError));
				}
			})
			.finally(() => {
				if (!controller.signal.aborted) {
					setLoading(false);
				}
			});

		return () => controller.abort();
	}, [filters, retryCount]);

	function updateFilters(changes) {
		const next = {
			...filters,
			...changes,
		};

		const params = new URLSearchParams();

		Object.entries(next).forEach(([key, value]) => {
			if (
				value !== "" &&
				value !== null &&
				value !== undefined &&
				!(key === "page" && Number(value) === 1)
			) {
				params.set(key, String(value));
			}
		});

		setSearchParams(params);
	}

	function applyFilters(values) {
		updateFilters({
			...values,
			sort: filters.sort,
			page: 1,
		});

		scrollToProducts();
	}

	function resetFilters() {
		setSearchParams(new URLSearchParams());
	}

	function selectCategory(categoryId) {
		updateFilters({
			category: String(categoryId),
			page: 1,
		});

		scrollToProducts();
	}

	const activeFilters = [
		{
			key: "search",
			label: filters.search ? `Search: ${filters.search}` : "",
		},
		{
			key: "category",
			label: filters.category
				? categories.find((item) => String(item.Id) === filters.category)
						?.Name || `Category ${filters.category}`
				: "",
		},
		{
			key: "brand",
			label: filters.brand
				? brands.find((item) => String(item.Id) === filters.brand)?.Name ||
					`Brand ${filters.brand}`
				: "",
		},
		{
			key: "min",
			label: filters.min !== "" ? `Min: $${filters.min}` : "",
		},
		{
			key: "max",
			label: filters.max !== "" ? `Max: $${filters.max}` : "",
		},
	].filter((item) => item.label);

	const pageCount = Math.max(1, Math.ceil(data.total / PAGE_SIZE));

	useEffect(() => {
		if (!loading && !error && filters.page > pageCount) {
			const params = new URLSearchParams(searchParams);

			if (pageCount === 1) {
				params.delete("page");
			} else {
				params.set("page", String(pageCount));
			}

			setSearchParams(params, { replace: true });
		}
	}, [loading, error, filters.page, pageCount, searchParams, setSearchParams]);

	return (
		<Stack spacing={{ xs: 4, md: 6 }}>
			{!activeFilters.length && <HeroSection />}

			<CategoryBrowser
				categories={categories}
				selectedCategory={filters.category}
				onSelect={selectCategory}
			/>

			<Box
				component="section"
				id="storefront-products"
				sx={{ scrollMarginTop: "150px" }}
			>
				<Stack
					direction={{
						xs: "column",
						sm: "row",
					}}
					alignItems={{
						xs: "stretch",
						sm: "center",
					}}
					justifyContent="space-between"
					gap={2}
					mb={3}
				>
					<Box>
						<Typography component="h2" variant="h4" fontWeight={800}>
							Explore products
						</Typography>

						<Typography color="text.secondary">
							{loading
								? "Loading products..."
								: error
									? "Product listing unavailable"
									: `${data.total} products found`}
						</Typography>
					</Box>

					<Stack direction="row" gap={1}>
						<Button
							variant="outlined"
							onClick={() => setMobileFilters(true)}
							sx={{
								display: {
									xs: "inline-flex",
									md: "none",
								},
							}}
						>
							Filters
						</Button>

						<TextField
							select
							size="small"
							label="Sort by"
							value={filters.sort}
							onChange={(e) =>
								updateFilters({
									sort: e.target.value,
									page: 1,
								})
							}
							sx={{
								minWidth: {
									xs: 150,
									sm: 200,
								},
								flex: 1,
							}}
						>
							{SORT_OPTIONS.map((option) => (
								<MenuItem key={option.value} value={option.value}>
									{option.label}
								</MenuItem>
							))}
						</TextField>
					</Stack>
				</Stack>

				{activeFilters.length > 0 && (
					<Stack direction="row" flexWrap="wrap" gap={1} mb={3}>
						{activeFilters.map((filter) => (
							<Chip
								key={filter.key}
								label={filter.label}
								onDelete={() =>
									updateFilters({
										[filter.key]: "",
										page: 1,
									})
								}
							/>
						))}

						<Button size="small" onClick={resetFilters}>
							Clear all
						</Button>
					</Stack>
				)}

				<Box
					sx={{
						display: "grid",
						gridTemplateColumns: {
							xs: "minmax(0, 1fr)",
							md: "240px minmax(0, 1fr)",
							lg: "260px minmax(0, 1fr)",
						},
						gap: 3,
						alignItems: "start",
					}}
				>
					<ProductFilters
						filters={filters}
						categories={categories}
						brands={brands}
						onApply={applyFilters}
						onReset={resetFilters}
						mobileOpen={mobileFilters}
						onClose={() => setMobileFilters(false)}
					/>

					<Box sx={{ minWidth: 0 }}>
						{error ? (
							<Alert
								severity="error"
								action={
									<Button
										color="inherit"
										onClick={() => setRetryCount((count) => count + 1)}
									>
										Retry
									</Button>
								}
							>
								{error}
							</Alert>
						) : loading ? (
							<Box
								sx={{
									display: "grid",
									gridTemplateColumns: {
										xs: "1fr",
										sm: "repeat(2, minmax(0, 1fr))",
										lg: "repeat(3, minmax(0, 1fr))",
										xl: "repeat(4, minmax(0, 1fr))",
									},
									gap: 2,
								}}
							>
								{Array.from({ length: 8 }, (_, index) => (
									<Card key={index} sx={{ p: 2 }}>
										<Skeleton variant="rounded" height={180} />

										<Skeleton sx={{ mt: 2 }} />
										<Skeleton width="75%" />
										<Skeleton width="45%" />

										<Skeleton variant="rounded" height={40} sx={{ mt: 2 }} />
									</Card>
								))}
							</Box>
						) : data.rows.length === 0 ? (
							<Card
								sx={{
									p: { xs: 3, md: 6 },
									textAlign: "center",
								}}
							>
								<Typography variant="h3" color="text.secondary">
									◈
								</Typography>

								<Typography variant="h5" fontWeight={700} mt={2}>
									No products found
								</Typography>

								<Typography color="text.secondary" my={2}>
									Try a different search or change your filters.
								</Typography>

								<Button variant="contained" onClick={resetFilters}>
									Clear filters
								</Button>
							</Card>
						) : (
							<>
								<Box
									sx={{
										display: "grid",
										gridTemplateColumns: {
											xs: "minmax(0, 1fr)",
											sm: "repeat(2, minmax(0, 1fr))",
											lg: "repeat(3, minmax(0, 1fr))",
											xl: "repeat(4, minmax(0, 1fr))",
										},
										gap: 2.5,
									}}
								>
									{data.rows.map((product) => (
										<ProductCard key={product.Id} product={product} />
									))}
								</Box>

								<Stack alignItems="center" spacing={1.5} mt={4}>
									<Typography variant="body2" color="text.secondary">
										Showing {(filters.page - 1) * PAGE_SIZE + 1}
										{"–"}
										{Math.min(filters.page * PAGE_SIZE, data.total)}
										{" of "}
										{data.total} products
									</Typography>

									<Pagination
										count={pageCount}
										page={Math.min(filters.page, pageCount)}
										color="primary"
										siblingCount={0}
										onChange={(_, page) => {
											updateFilters({ page });
											scrollToProducts();
										}}
									/>
								</Stack>
							</>
						)}
					</Box>
				</Box>
			</Box>
		</Stack>
	);
}
