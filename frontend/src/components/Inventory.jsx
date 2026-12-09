import React, { useState, useEffect, useRef } from "react";

import {
	Box,
	Card,
	Stack,
	Button,
	Typography,
	TextField,
	MenuItem,
	Chip,
	Alert,
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	TableContainer,
	Pagination,
	CircularProgress,
	Tabs,
	Tab,
} from "@mui/material";

const money = (value) => "$" + Number(value ?? 0).toFixed(2);

const errorMessage = (error) =>
	error.response?.data?.error || "Unable to process inventory request";

const isAdmin = (user) => String(user?.Role).toLowerCase() === "administrator";

const transactionTypes = [
	"PURCHASE",
	"SALE",
	"CANCELLATION",
	"RETURN",
	"STOCK_OUT",
	"ADJUSTMENT",
];

const operationTitles = {
	"stock-in": "Stock in",
	"stock-out": "Stock out",
	adjustment: "Stock adjustment",
};

function StockChip({ status }) {
	const labels = {
		IN_STOCK: "In stock",
		LOW_STOCK: "Low stock",
		OUT_OF_STOCK: "Out of stock",
	};

	const colors = {
		IN_STOCK: "success",
		LOW_STOCK: "warning",
		OUT_OF_STOCK: "error",
	};

	return (
		<Chip
			size="small"
			label={labels[status] || status}
			color={colors[status] || "default"}
		/>
	);
}

function InventoryContent({ api }) {
	const [summary, setSummary] = useState(null);

	const [data, setData] = useState({
		items: [],
		totalPages: 0,
	});

	const [history, setHistory] = useState({
		items: [],
		totalPages: 0,
	});

	const [tab, setTab] = useState(0);
	const [search, setSearch] = useState("");
	const [query, setQuery] = useState("");
	const [status, setStatus] = useState("ALL");
	const [page, setPage] = useState(1);
	const [historyPage, setHistoryPage] = useState(1);
	const [historyType, setHistoryType] = useState("");
	const [revision, setRevision] = useState(0);

	const [loading, setLoading] = useState(true);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");

	const [dialog, setDialog] = useState(false);
	const [product, setProduct] = useState(null);
	const [operation, setOperation] = useState("stock-in");

	const [quantity, setQuantity] = useState("");
	const [note, setNote] = useState("");
	const [reference, setReference] = useState("");

	const [minimumDialog, setMinimumDialog] = useState(false);

	const [minimumStock, setMinimumStock] = useState("");

	const pending = useRef(false);

	// ======================================
	// Load inventory dashboard
	// ======================================

	useEffect(() => {
		let cancelled = false;

		api
			.get("/inventory/dashboard")
			.then((response) => {
				if (!cancelled) {
					setSummary(response.data);
				}
			})
			.catch((error) => {
				if (!cancelled) {
					setError(errorMessage(error));
				}
			});

		return () => {
			cancelled = true;
		};
	}, [api, revision]);

	// ======================================
	// Load product inventory
	// ======================================

	useEffect(() => {
		let cancelled = false;

		setLoading(true);

		api
			.get("/inventory/products", {
				params: {
					page,
					limit: 10,
					search: query,
					status,
				},
			})
			.then((response) => {
				if (!cancelled) {
					setData(response.data);

					// A stock change can empty the last page of a filtered list.
					const lastPage = Math.max(response.data.totalPages, 1);

					if (page > lastPage) {
						setPage(lastPage);
					}
				}
			})
			.catch((error) => {
				if (!cancelled) {
					setError(errorMessage(error));
				}
			})
			.finally(() => {
				if (!cancelled) {
					setLoading(false);
				}
			});

		return () => {
			cancelled = true;
		};
	}, [api, page, query, status, revision]);

	// ======================================
	// Load transaction history
	// ======================================

	useEffect(() => {
		if (tab !== 1) return;

		let cancelled = false;

		api
			.get("/inventory/history", {
				params: {
					page: historyPage,
					limit: 20,
					type: historyType || undefined,
				},
			})
			.then((response) => {
				if (!cancelled) {
					setHistory(response.data);
				}
			})
			.catch((error) => {
				if (!cancelled) {
					setError(errorMessage(error));
				}
			});

		return () => {
			cancelled = true;
		};
	}, [api, tab, historyPage, historyType, revision]);

	function refresh() {
		setError("");
		setRevision((value) => value + 1);
	}

	function closeDialogs() {
		if (busy) return;

		setDialog(false);
		setMinimumDialog(false);
		setError("");
	}

	// ======================================
	// Open stock movement dialog
	// ======================================

	function openMovement(item, type) {
		setProduct(item);
		setOperation(type);

		setQuantity(type === "adjustment" ? String(item.Stock) : "");

		setNote("");
		setReference("");
		setError("");
		setNotice("");
		setDialog(true);
	}

	// ======================================
	// Calculate expected stock
	// ======================================

	const currentStock = Number(product?.Stock ?? 0);

	const inputQuantity = Number(quantity);

	const expectedStock = {
		"stock-in": currentStock + inputQuantity,
		"stock-out": currentStock - inputQuantity,
		adjustment: inputQuantity,
	}[operation];

	const validMovement =
		quantity.trim() !== "" &&
		Number.isInteger(inputQuantity) &&
		inputQuantity >= 0 &&
		expectedStock >= 0 &&
		expectedStock <= 2147483647 &&
		expectedStock !== currentStock &&
		note.trim().length > 0;

	// ======================================
	// Save stock movement
	// ======================================

	async function saveMovement() {
		if (pending.current || !product || !validMovement) {
			return;
		}

		pending.current = true;
		setBusy(true);
		setError("");
		setNotice("");

		try {
			const response = await api.post(`/inventory/${operation}`, {
				productId: product.Id,
				quantity: inputQuantity,
				note,
				referenceNumber: reference || null,
			});

			setNotice(
				`${response.data.productName}: ` +
					`${response.data.stockBefore} → ` +
					`${response.data.stockAfter} units`,
			);

			setDialog(false);
			refresh();
		} catch (error) {
			setError(errorMessage(error));
		} finally {
			pending.current = false;
			setBusy(false);
		}
	}

	// ======================================
	// Minimum stock configuration
	// ======================================

	function openMinimum(item) {
		setProduct(item);
		setMinimumStock(String(item.MinimumStock));

		setError("");
		setNotice("");
		setMinimumDialog(true);
	}

	const minimumValue = Number(minimumStock);

	const validMinimum =
		minimumStock.trim() !== "" &&
		Number.isInteger(minimumValue) &&
		minimumValue >= 0 &&
		minimumValue <= 2147483647;

	async function saveMinimum() {
		if (pending.current || !product || !validMinimum) {
			return;
		}

		pending.current = true;
		setBusy(true);
		setError("");

		try {
			await api.patch(`/inventory/products/${product.Id}/minimum-stock`, {
				minimumStock: minimumValue,
			});

			setMinimumDialog(false);
			setNotice("Minimum stock updated");
			refresh();
		} catch (error) {
			setError(errorMessage(error));
		} finally {
			pending.current = false;
			setBusy(false);
		}
	}

	const cards = summary
		? [
				{
					title: "Total products",
					value: summary.TotalProducts,
					color: "primary.main",
				},
				{
					title: "Total stock units",
					value: summary.TotalStock,
					color: "primary.main",
				},
				{
					title: "In stock",
					value: summary.InStockProducts,
					color: "success.main",
				},
				{
					title: "Low stock",
					value: summary.LowStockProducts,
					color: "warning.main",
				},
				{
					title: "Out of stock",
					value: summary.OutOfStockProducts,
					color: "error.main",
				},
				{
					title: "Inventory retail value",
					value: money(summary.InventoryRetailValue),
					color: "primary.main",
				},
			]
		: [];

	return (
		<Stack spacing={3}>
			{/* Page heading */}

			<Typography variant="h4" fontWeight={800}>
				Inventory Management
			</Typography>

			<Typography color="text.secondary">
				Monitor and manage product inventory.
			</Typography>

			{error && !dialog && !minimumDialog && (
				<Alert severity="error">{error}</Alert>
			)}

			{notice && <Alert severity="success">{notice}</Alert>}

			{/* Inventory KPI cards */}

			<Box
				sx={{
					display: "grid",
					gridTemplateColumns: {
						xs: "repeat(2, 1fr)",
						md: "repeat(3, 1fr)",
					},
					gap: 2,
				}}
			>
				{cards.map((item) => (
					<Card key={item.title} sx={{ p: 3 }}>
						<Typography color="text.secondary">{item.title}</Typography>

						<Typography variant="h4" fontWeight={800} color={item.color}>
							{item.value}
						</Typography>
					</Card>
				))}
			</Box>

			{/* Navigation tabs */}

			<Tabs value={tab} onChange={(_, value) => setTab(value)}>
				<Tab label="Product inventory" />
				<Tab label="Transaction history" />
			</Tabs>

			{/* Product inventory */}

			{tab === 0 && (
				<Stack spacing={2}>
					<Stack
						direction={{
							xs: "column",
							sm: "row",
						}}
						spacing={2}
					>
						<TextField
							label="Search product or SKU"
							value={search}
							onChange={(event) => setSearch(event.target.value)}
							fullWidth
						/>

						<TextField
							select
							label="Stock status"
							value={status}
							onChange={(event) => {
								setStatus(event.target.value);
								setPage(1);
							}}
							sx={{ minWidth: 180 }}
						>
							<MenuItem value="ALL">All products</MenuItem>

							<MenuItem value="IN_STOCK">In stock</MenuItem>

							<MenuItem value="LOW_STOCK">Low stock</MenuItem>

							<MenuItem value="OUT_OF_STOCK">Out of stock</MenuItem>
						</TextField>

						<Button
							variant="contained"
							onClick={() => {
								setQuery(search);
								setPage(1);
							}}
						>
							Search
						</Button>

						<Button onClick={refresh}>Refresh</Button>
					</Stack>

					{loading ? (
						<CircularProgress />
					) : (
						<TableContainer component={Card}>
							<Table>
								<TableHead>
									<TableRow>
										<TableCell>SKU</TableCell>
										<TableCell>Product</TableCell>
										<TableCell>Price</TableCell>
										<TableCell>Stock</TableCell>
										<TableCell>Minimum</TableCell>
										<TableCell>Status</TableCell>
										<TableCell>Actions</TableCell>
									</TableRow>
								</TableHead>

								<TableBody>
									{data.items.map((item) => (
										<TableRow key={item.Id}>
											<TableCell>{item.SKU}</TableCell>

											<TableCell>{item.Name}</TableCell>

											<TableCell>{money(item.Price)}</TableCell>

											<TableCell>{item.Stock}</TableCell>

											<TableCell>
												<Button onClick={() => openMinimum(item)}>
													{item.MinimumStock}
												</Button>
											</TableCell>

											<TableCell>
												<StockChip status={item.StockStatus} />
											</TableCell>

											<TableCell>
												<Stack direction="row" spacing={1}>
													<Button
														size="small"
														color="success"
														variant="outlined"
														onClick={() => openMovement(item, "stock-in")}
													>
														Stock in
													</Button>

													<Button
														size="small"
														color="error"
														variant="outlined"
														disabled={Number(item.Stock) === 0}
														onClick={() => openMovement(item, "stock-out")}
													>
														Stock out
													</Button>

													<Button
														size="small"
														onClick={() => openMovement(item, "adjustment")}
													>
														Adjust
													</Button>
												</Stack>
											</TableCell>
										</TableRow>
									))}

									{!data.items.length && (
										<TableRow>
											<TableCell colSpan={7}>No products found.</TableCell>
										</TableRow>
									)}
								</TableBody>
							</Table>
						</TableContainer>
					)}

					{data.totalPages > 1 && (
						<Pagination
							count={data.totalPages}
							page={page}
							onChange={(_, value) => setPage(value)}
						/>
					)}
				</Stack>
			)}

			{/* Transaction history */}

			{tab === 1 && (
				<Stack spacing={2}>
					<TextField
						select
						label="Transaction type"
						value={historyType}
						onChange={(event) => {
							setHistoryType(event.target.value);

							setHistoryPage(1);
						}}
						sx={{ maxWidth: 250 }}
					>
						<MenuItem value="">All transactions</MenuItem>

						{transactionTypes.map((type) => (
							<MenuItem key={type} value={type}>
								{type}
							</MenuItem>
						))}
					</TextField>

					<TableContainer component={Card}>
						<Table>
							<TableHead>
								<TableRow>
									<TableCell>Date</TableCell>
									<TableCell>Product</TableCell>
									<TableCell>Type</TableCell>
									<TableCell>Before</TableCell>
									<TableCell>Change</TableCell>
									<TableCell>After</TableCell>
									<TableCell>Reference</TableCell>
									<TableCell>Note</TableCell>
									<TableCell>Changed by</TableCell>
								</TableRow>
							</TableHead>

							<TableBody>
								{history.items.map((item) => (
									<TableRow key={item.Id}>
										<TableCell>
											{new Date(item.CreatedAt).toLocaleString()}
										</TableCell>

										<TableCell>{item.ProductName}</TableCell>

										<TableCell>{item.TransactionType}</TableCell>

										<TableCell>{item.StockBefore}</TableCell>

										<TableCell>
											<Typography
												fontWeight={700}
												color={
													item.QuantityChange > 0
														? "success.main"
														: "error.main"
												}
											>
												{item.QuantityChange > 0 ? "+" : ""}
												{item.QuantityChange}
											</Typography>
										</TableCell>

										<TableCell>{item.StockAfter}</TableCell>

										<TableCell>{item.ReferenceNumber || "-"}</TableCell>

										<TableCell>{item.Note || "-"}</TableCell>

										<TableCell>{item.ChangedByName || "-"}</TableCell>
									</TableRow>
								))}

								{!history.items.length && (
									<TableRow>
										<TableCell colSpan={9}>
											No inventory transactions.
										</TableCell>
									</TableRow>
								)}
							</TableBody>
						</Table>
					</TableContainer>

					{history.totalPages > 1 && (
						<Pagination
							count={history.totalPages}
							page={historyPage}
							onChange={(_, value) => setHistoryPage(value)}
						/>
					)}
				</Stack>
			)}

			{/* Stock movement dialog */}

			<Dialog open={dialog} onClose={closeDialogs} fullWidth maxWidth="sm">
				<DialogTitle>{operationTitles[operation]}</DialogTitle>

				<DialogContent>
					<Stack spacing={2} mt={1}>
						{error && <Alert severity="error">{error}</Alert>}

						<Typography fontWeight={700}>{product?.Name}</Typography>

						<Typography>Current stock: {currentStock}</Typography>

						<TextField
							type="number"
							label={
								operation === "adjustment"
									? "Actual physical stock"
									: "Quantity"
							}
							value={quantity}
							disabled={busy}
							onChange={(event) => setQuantity(event.target.value)}
							slotProps={{
								htmlInput: {
									min: operation === "adjustment" ? 0 : 1,
									step: 1,
								},
							}}
							fullWidth
						/>

						<TextField
							label="Reference number"
							value={reference}
							disabled={busy}
							slotProps={{ htmlInput: { maxLength: 100 } }}
							onChange={(event) => setReference(event.target.value)}
						/>

						<TextField
							label="Reason / Note"
							value={note}
							multiline
							rows={3}
							required
							disabled={busy}
							slotProps={{ htmlInput: { maxLength: 250 } }}
							onChange={(event) => setNote(event.target.value)}
						/>

						<Alert severity={expectedStock < 0 ? "error" : "info"}>
							Estimated stock after movement: {expectedStock}
						</Alert>
					</Stack>
				</DialogContent>

				<DialogActions>
					<Button disabled={busy} onClick={closeDialogs}>
						Cancel
					</Button>

					<Button
						variant="contained"
						disabled={busy || !validMovement}
						onClick={saveMovement}
					>
						{busy ? "Saving..." : "Save"}
					</Button>
				</DialogActions>
			</Dialog>

			{/* Minimum stock dialog */}

			<Dialog
				open={minimumDialog}
				onClose={closeDialogs}
				fullWidth
				maxWidth="xs"
			>
				<DialogTitle>Configure minimum stock</DialogTitle>

				<DialogContent>
					<Stack spacing={2} mt={1}>
						{error && <Alert severity="error">{error}</Alert>}

						<Typography>{product?.Name}</Typography>

						<TextField
							type="number"
							label="Minimum stock"
							value={minimumStock}
							disabled={busy}
							onChange={(event) => setMinimumStock(event.target.value)}
							slotProps={{
								htmlInput: {
									min: 0,
									step: 1,
								},
							}}
						/>
					</Stack>
				</DialogContent>

				<DialogActions>
					<Button disabled={busy} onClick={closeDialogs}>
						Cancel
					</Button>

					<Button
						variant="contained"
						disabled={busy || !validMinimum}
						onClick={saveMinimum}
					>
						Save
					</Button>
				</DialogActions>
			</Dialog>
		</Stack>
	);
}

export function InventoryPage({ api, user }) {
	if (!isAdmin(user)) {
		return <Alert severity="error">Administrator access required.</Alert>;
	}

	return <InventoryContent key={user.Id} api={api} />;
}
