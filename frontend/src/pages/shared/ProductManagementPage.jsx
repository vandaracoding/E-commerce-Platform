import React, {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";

import {
	Alert,
	Box,
	Button,
	Card,
	Stack,
	TextField,
	Typography,
} from "@mui/material";

import useAuth from "../../hooks/useAuth.js";

import { ROLES } from "../../constants/roles.js";

import { getApiError } from "../../services/api.js";

import productService from "../../services/productService.js";

import taxonomyService from "../../services/taxonomyService.js";

import PageHeader from "../../components/common/PageHeader.jsx";

import LoadingState from "../../components/common/LoadingState.jsx";

import ErrorState from "../../components/common/ErrorState.jsx";

import ProductForm, {
	EMPTY_PRODUCT,
} from "../../components/products/ProductForm.jsx";

import ProductList from "../../components/products/ProductList.jsx";

export default function ProductManagementPage() {
	const { user } = useAuth();

	const isAdmin = user?.Role === ROLES.ADMIN;

	const isSeller = user?.Role === ROLES.SELLER;

	const allowed = isAdmin || isSeller;

	const [products, setProducts] = useState([]);
	const [categories, setCategories] = useState([]);
	const [brands, setBrands] = useState([]);

	const [product, setProduct] = useState({
		...EMPTY_PRODUCT,
	});

	const [formOpen, setFormOpen] = useState(false);
	const [search, setSearch] = useState("");
	const [loading, setLoading] = useState(true);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [loadError, setLoadError] = useState("");
	const [notice, setNotice] = useState("");

	const mutationLock = useRef(false);
	const controllerRef = useRef(null);
	const formRef = useRef(null);
	const mountedRef = useRef(false);

	const load = useCallback(async () => {
		controllerRef.current?.abort();

		const controller = new AbortController();

		controllerRef.current = controller;

		setLoading(true);
		setLoadError("");

		try {
			const [rows, cats, brandRows] = await Promise.all([
				productService.getMine(controller.signal),
				taxonomyService.getCategories(controller.signal),
				taxonomyService.getBrands(controller.signal),
			]);

			if (controller.signal.aborted) return;

			if (
				!Array.isArray(rows) ||
				!Array.isArray(cats) ||
				!Array.isArray(brandRows)
			) {
				throw new Error("Unexpected API response format.");
			}

			setProducts(rows);
			setCategories(cats);
			setBrands(brandRows);
		} catch (requestError) {
			if (!controller.signal.aborted) {
				setLoadError(getApiError(requestError));
			}
		} finally {
			if (!controller.signal.aborted) {
				setLoading(false);
			}
		}
	}, []);

	useEffect(() => {
		mountedRef.current = true;

		if (allowed) {
			void load();
		}

		return () => {
			mountedRef.current = false;
			controllerRef.current?.abort();
		};
	}, [allowed, user?.Id, load]);

	const filteredProducts = useMemo(() => {
		const keyword = search.trim().toLowerCase();

		if (!keyword) return products;

		return products.filter((item) =>
			[item.Name, item.SKU, item.Category, item.Brand].some((value) =>
				String(value ?? "")
					.toLowerCase()
					.includes(keyword),
			),
		);
	}, [products, search]);

	const stats = useMemo(
		() => ({
			total: products.length,

			inStock: products.filter((item) => Number(item.Stock) > 0).length,

			outOfStock: products.filter((item) => Number(item.Stock) === 0).length,
		}),
		[products],
	);

	function openForm(item = EMPTY_PRODUCT) {
		setProduct({ ...item });
		setFormOpen(true);
		setError("");
		setNotice("");

		requestAnimationFrame(() => {
			formRef.current?.scrollIntoView({
				behavior: "smooth",
				block: "start",
			});
		});
	}

	function closeForm() {
		setFormOpen(false);
		setProduct({ ...EMPTY_PRODUCT });
	}

	function changeProduct(name, value) {
		setProduct((previous) => ({
			...previous,
			[name]: value,
		}));
	}

	async function performMutation(operation, successMessage, afterSuccess) {
		if (mutationLock.current) return;

		mutationLock.current = true;

		setBusy(true);
		setError("");
		setNotice("");

		try {
			await operation();

			if (!mountedRef.current) return;

			afterSuccess?.();

			setNotice(successMessage);

			await load();
		} catch (requestError) {
			if (mountedRef.current) {
				setError(getApiError(requestError));
			}
		} finally {
			mutationLock.current = false;

			if (mountedRef.current) {
				setBusy(false);
			}
		}
	}

	async function saveProduct(event) {
		event.preventDefault();

		const price = Number(product.Price);

		const categoryId = Number(product.CategoryId);

		if (
			!product.Name.trim() ||
			!product.SKU.trim() ||
			product.Price === "" ||
			product.Price === null ||
			!Number.isFinite(price) ||
			price < 0 ||
			!Number.isInteger(categoryId) ||
			categoryId <= 0
		) {
			setError("Enter a valid product name, SKU, category and price.");

			return;
		}

		// Explicit allowlist: never send Stock,
		// MinimumStock, SellerId or Active.

		const payload = {
			Name: product.Name.trim(),
			SKU: product.SKU.trim(),
			CategoryId: product.CategoryId,
			BrandId: product.BrandId ?? "",
			Price: product.Price,
			Description: product.Description ?? "",
			ImageUrl: product.ImageUrl ?? "",
		};

		const editing = Boolean(product.Id);

		await performMutation(
			() =>
				editing
					? productService.update(product.Id, payload)
					: productService.create(payload),

			editing
				? "Product updated successfully."
				: "Product created successfully.",

			closeForm,
		);
	}

	async function deactivateProduct(item) {
		if (!window.confirm(`Deactivate "${item.Name}"?`)) {
			return;
		}

		await performMutation(
			() => productService.deactivate(item.Id),

			"Product deactivated successfully.",

			() => {
				if (product.Id === item.Id) {
					closeForm();
				}
			},
		);
	}

	if (!allowed) {
		return (
			<Alert severity="warning">Seller or administrator access required.</Alert>
		);
	}

	return (
		<Stack spacing={3}>
			<PageHeader
				title={isSeller ? "My Products" : "Product Management"}
				subtitle={
					isSeller
						? "Manage your own product catalog."
						: "Manage the PrismTech product catalog."
				}
				actions={
					<>
						<Button
							variant="outlined"
							disabled={loading || busy}
							onClick={() => void load()}
						>
							Refresh
						</Button>

						<Button
							variant="contained"
							disabled={busy || loading || Boolean(loadError)}
							onClick={() => openForm()}
						>
							+ New product
						</Button>
					</>
				}
			/>

			{error && (
				<Alert severity="error" onClose={() => setError("")}>
					{error}
				</Alert>
			)}

			{notice && (
				<Alert severity="success" onClose={() => setNotice("")}>
					{notice}
				</Alert>
			)}

			{!loading && !loadError && (
				<Box
					sx={{
						display: "grid",
						gridTemplateColumns: {
							xs: "1fr",
							sm: "repeat(3, minmax(0, 1fr))",
						},
						gap: 2,
					}}
				>
					{[
						["Total products", stats.total],
						["In stock", stats.inStock],
						["Out of stock", stats.outOfStock],
					].map(([label, value]) => (
						<Card key={label} sx={{ p: 3 }}>
							<Typography color="text.secondary">{label}</Typography>

							<Typography variant="h4" fontWeight={800}>
								{value.toLocaleString()}
							</Typography>
						</Card>
					))}
				</Box>
			)}

			{formOpen && (
				<Box ref={formRef} sx={{ scrollMarginTop: "90px" }}>
					<ProductForm
						product={product}
						categories={categories}
						brands={brands}
						isAdmin={isAdmin}
						busy={busy || loading || Boolean(loadError)}
						onChange={changeProduct}
						onSubmit={saveProduct}
						onCancel={closeForm}
					/>
				</Box>
			)}

			{loading ? (
				<LoadingState message="Loading product catalog..." />
			) : loadError ? (
				<ErrorState message={loadError} onRetry={() => void load()} />
			) : (
				<>
					<TextField
						label="Search products"
						placeholder="Search by name, SKU, category or brand"
						value={search}
						onChange={(event) => setSearch(event.target.value)}
						size="small"
						fullWidth
					/>

					<Typography variant="body2" color="text.secondary">
						{filteredProducts.length} of {products.length} products
					</Typography>

					<ProductList
						products={filteredProducts}
						busy={busy}
						onEdit={openForm}
						onDelete={deactivateProduct}
					/>
				</>
			)}
		</Stack>
	);
}
