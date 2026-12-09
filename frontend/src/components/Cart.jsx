import React, {
	createContext,
	useContext,
	useEffect,
	useMemo,
	useState,
	useRef,
} from "react";

import {
	Box,
	Card,
	Stack,
	Button,
	Typography,
	Alert,
	Divider,
	Badge,
	Snackbar,
	CircularProgress,
} from "@mui/material";

import { Link, useNavigate } from "react-router-dom";

const CartContext = createContext(null);

const emptyCart = {
	items: [],
	itemCount: 0,
	totalQuantity: 0,
	subtotal: 0,
	canCheckout: false,
};

const money = (value) => "$" + Number(value).toFixed(2);

const errorMessage = (error) =>
	error.response?.data?.error || "Unable to process shopping cart";

// Cart state management
export function CartProvider({ api, user, children }) {
	const [data, setData] = useState(emptyCart);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");

	const pending = useRef(false);
	const generation = useRef(0);

	useEffect(() => {
		const current = ++generation.current;

		setData(emptyCart);
		setError("");
		setNotice("");

		if (!user) {
			pending.current = false;
			setBusy(false);
			return;
		}

		pending.current = true;
		setBusy(true);

		api
			.get("/cart")
			.then((response) => {
				if (current === generation.current) {
					setData(response.data);
				}
			})
			.catch((error) => {
				if (current === generation.current) {
					setError(errorMessage(error));
				}
			})
			.finally(() => {
				if (current === generation.current) {
					pending.current = false;
					setBusy(false);
				}
			});

		return () => {
			generation.current++;
		};
	}, [api, user?.Id]);

	const value = useMemo(() => {
		async function action(request, message) {
			if (!user || pending.current) return false;

			const current = generation.current;

			pending.current = true;
			setBusy(true);
			setError("");

			try {
				const response = await request();

				if (current !== generation.current) {
					return false;
				}

				setData(response.data);

				if (message) setNotice(message);

				return true;
			} catch (error) {
				if (current === generation.current) {
					setError(errorMessage(error));
				}

				return false;
			} finally {
				if (current === generation.current) {
					pending.current = false;
					setBusy(false);
				}
			}
		}

		const add = (productId, quantity = 1) =>
			action(
				() =>
					api.post("/cart/items", {
						productId,
						quantity,
					}),
				"Product added to cart",
			);

		const update = (id, quantity) =>
			action(() =>
				api.put(`/cart/items/${id}`, {
					quantity,
				}),
			);

		const remove = (id) =>
			action(() => api.delete(`/cart/items/${id}`), "Product removed");

		const clear = () =>
			action(() => api.delete("/cart"), "Shopping cart cleared");

		const refresh = () => action(() => api.get("/cart"));

		return {
			user,
			data,
			busy,
			error,
			setError,
			add,
			update,
			remove,
			clear,
			refresh,
		};
	}, [api, user, data, busy, error]);

	return (
		<CartContext.Provider value={value}>
			{children}

			<Snackbar
				open={Boolean(notice)}
				autoHideDuration={3000}
				onClose={(_, reason) => {
					if (reason !== "clickaway") setNotice("");
				}}
			>
				<Alert severity="success" onClose={() => setNotice("")}>
					{notice}
				</Alert>
			</Snackbar>

			<Snackbar
				open={Boolean(error)}
				autoHideDuration={5000}
				onClose={(_, reason) => {
					if (reason !== "clickaway") setError("");
				}}
			>
				<Alert severity="error" onClose={() => setError("")}>
					{error}
				</Alert>
			</Snackbar>
		</CartContext.Provider>
	);
}

export function useCart() {
	const context = useContext(CartContext);

	if (!context) {
		throw new Error("useCart must be used inside CartProvider");
	}

	return context;
}

// Add to cart button
export function AddToCartButton({ product }) {
	const { user, add, busy } = useCart();
	const navigate = useNavigate();

	const outOfStock = Number(product.Stock) <= 0;

	async function handleAdd() {
		if (!user) {
			navigate("/login");
			return;
		}

		await add(product.Id, 1);
	}

	return (
		<Button
			variant="contained"
			fullWidth
			disabled={busy || outOfStock}
			onClick={handleAdd}
			sx={{ mt: 1 }}
		>
			{outOfStock ? "Out of stock" : "Add to cart"}
		</Button>
	);
}

// Navigation cart button
export function CartButton() {
	const { data } = useCart();

	return (
		<Button component={Link} to="/cart" sx={{ mr: 2 }}>
			<Badge badgeContent={data.totalQuantity} color="primary">
				Shopping cart
			</Badge>
		</Button>
	);
}

// Shopping cart page
export function CartPage() {
	const { user, data, busy, error, update, remove, clear } = useCart();

	if (!user) {
		return (
			<Card sx={{ p: 4, textAlign: "center" }}>
				<Typography variant="h5">Please sign in</Typography>

				<Button component={Link} to="/login" variant="contained" sx={{ mt: 2 }}>
					Sign in
				</Button>
			</Card>
		);
	}

	if (busy && !data.items.length) {
		return <CircularProgress />;
	}

	if (error && !data.items.length) {
		return <Alert severity="error">{error}</Alert>;
	}

	if (!data.items.length) {
		return (
			<Card sx={{ p: 5, textAlign: "center" }}>
				<Typography variant="h4">Your cart is empty</Typography>

				<Typography color="text.secondary" sx={{ my: 2 }}>
					Discover our latest technology products.
				</Typography>

				<Button component={Link} to="/" variant="contained">
					Continue shopping
				</Button>
			</Card>
		);
	}

	return (
		<>
			<Typography variant="h4" fontWeight={800}>
				Shopping cart
			</Typography>

			<Typography color="text.secondary" mb={3}>
				{data.totalQuantity} items in your cart
			</Typography>

			<Box
				sx={{
					display: "grid",
					gridTemplateColumns: {
						xs: "1fr",
						md: "2fr 1fr",
					},
					gap: 3,
					alignItems: "start",
				}}
			>
				<Stack spacing={2}>
					{data.items.map((item) => (
						<Card key={item.Id} sx={{ p: 2 }}>
							<Stack
								direction={{
									xs: "column",
									sm: "row",
								}}
								gap={2}
								alignItems="center"
							>
								<Box
									sx={{
										width: 110,
										height: 100,
										bgcolor: "#e8e5ff",
										borderRadius: 2,
										display: "grid",
										placeItems: "center",
									}}
								>
									{item.ImageUrl ? (
										<img
											src={item.ImageUrl}
											alt={item.Name}
											style={{
												maxWidth: "100%",
												maxHeight: "100%",
												objectFit: "contain",
											}}
										/>
									) : (
										<Typography variant="h3">◈</Typography>
									)}
								</Box>

								<Box flex={1}>
									<Typography
										component={Link}
										to={`/products/${item.ProductId}`}
										variant="h6"
										sx={{
											color: "inherit",
											textDecoration: "none",
										}}
									>
										{item.Name}
									</Typography>

									<Typography color="text.secondary">
										SKU: {item.SKU}
									</Typography>

									<Typography fontWeight={700}>{money(item.Price)}</Typography>

									<Typography variant="body2">{item.Stock} in stock</Typography>

									{!Number(item.Available) && (
										<Alert severity="warning">
											Product or quantity unavailable
										</Alert>
									)}

									<Stack direction="row" alignItems="center" gap={1} mt={2}>
										<Button
											variant="outlined"
											size="small"
											disabled={
												busy ||
												item.Quantity <= 1 ||
												!item.Active ||
												Number(item.Stock) <= 0
											}
											onClick={() =>
												update(
													item.Id,
													Math.min(item.Quantity - 1, Number(item.Stock)),
												)
											}
										>
											−
										</Button>

										<Typography>{item.Quantity}</Typography>

										<Button
											variant="outlined"
											size="small"
											disabled={
												busy ||
												!item.Active ||
												Number(item.Quantity) >=
													Math.min(Number(item.Stock), 999)
											}
											onClick={() => update(item.Id, item.Quantity + 1)}
										>
											+
										</Button>
									</Stack>
								</Box>

								<Stack alignItems="center">
									<Typography fontWeight={800}>
										{money(item.LineTotal)}
									</Typography>

									<Button
										color="error"
										disabled={busy}
										onClick={() => remove(item.Id)}
									>
										Remove
									</Button>
								</Stack>
							</Stack>
						</Card>
					))}

					<Stack direction="row" justifyContent="space-between">
						<Button component={Link} to="/">
							Continue shopping
						</Button>

						<Button
							color="error"
							disabled={busy}
							onClick={() => {
								if (window.confirm("Clear your shopping cart?")) {
									clear();
								}
							}}
						>
							Clear cart
						</Button>
					</Stack>
				</Stack>

				<Card sx={{ p: 3 }}>
					<Typography variant="h5" fontWeight={700}>
						Order summary
					</Typography>

					<Stack spacing={2} mt={3}>
						<Stack direction="row" justifyContent="space-between">
							<Typography>Subtotal</Typography>

							<Typography>{money(data.subtotal)}</Typography>
						</Stack>

						<Stack direction="row" justifyContent="space-between">
							<Typography>Shipping</Typography>

							<Typography variant="body2">At checkout</Typography>
						</Stack>

						<Divider />

						<Stack direction="row" justifyContent="space-between">
							<Typography fontWeight={800}>Estimated total</Typography>

							<Typography fontWeight={800}>{money(data.subtotal)}</Typography>
						</Stack>

						<Button
							component={Link}
							to="/checkout"
							variant="contained"
							size="large"
							fullWidth
							disabled={busy || !data.canCheckout}
						>
							Proceed to checkout
						</Button>
					</Stack>
				</Card>
			</Box>
		</>
	);
}
