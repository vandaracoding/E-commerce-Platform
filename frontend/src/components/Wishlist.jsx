import React, {
	createContext,
	useContext,
	useEffect,
	useState,
	useRef,
} from "react";

import {
	Box,
	Card,
	CardContent,
	Stack,
	Button,
	IconButton,
	Typography,
	Alert,
	Badge,
	Snackbar,
	CircularProgress,
} from "@mui/material";

import { Link, useNavigate } from "react-router-dom";

import { useCart } from "./Cart.jsx";

const WishlistContext = createContext(null);

const emptyWishlist = {
	items: [],
	itemCount: 0,
};

const money = (value) => "$" + Number(value).toFixed(2);

const errorMessage = (error) =>
	error.response?.data?.error || "Unable to process wishlist";

// Wishlist state management
export function WishlistProvider({ api, user, children }) {
	const [data, setData] = useState(emptyWishlist);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");

	const pending = useRef(false);
	const generation = useRef(0);

	const { refresh: refreshCart, busy: cartBusy } = useCart();

	useEffect(() => {
		const current = ++generation.current;

		setData(emptyWishlist);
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
			.get("/wishlist")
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

	async function action(request, message, afterSuccess) {
		if (!user || pending.current) {
			return false;
		}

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

			if (message) {
				setNotice(message);
			}

			if (afterSuccess) {
				await afterSuccess();
			}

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

	const add = (productId) =>
		action(
			() =>
				api.post("/wishlist/items", {
					productId,
				}),
			"Product saved to wishlist",
		);

	const remove = (id) =>
		action(
			() => api.delete(`/wishlist/items/${id}`),
			"Product removed from wishlist",
		);

	const clear = () => action(() => api.delete("/wishlist"), "Wishlist cleared");

	const moveToCart = (id) => {
		if (cartBusy) {
			return false;
		}

		return action(
			() => api.post(`/wishlist/items/${id}/move-to-cart`),
			"Product moved to shopping cart",
			async () => {
				const refreshed = await refreshCart();

				if (!refreshed) {
					setNotice(
						"Product moved. Reopen your session " +
							"if the cart count has not updated.",
					);
				}
			},
		);
	};

	const isSaved = (productId) =>
		data.items.some((item) => Number(item.ProductId) === Number(productId));

	const toggle = (productId) => {
		const existing = data.items.find(
			(item) => Number(item.ProductId) === Number(productId),
		);

		return existing ? remove(existing.Id) : add(productId);
	};

	return (
		<WishlistContext.Provider
			value={{
				user,
				data,
				busy,
				cartBusy,
				error,
				add,
				remove,
				clear,
				moveToCart,
				isSaved,
				toggle,
			}}
		>
			{children}

			<Snackbar
				open={Boolean(notice)}
				autoHideDuration={3000}
				onClose={() => setNotice("")}
			>
				<Alert severity="success" onClose={() => setNotice("")}>
					{notice}
				</Alert>
			</Snackbar>

			<Snackbar
				open={Boolean(error)}
				autoHideDuration={5000}
				onClose={() => setError("")}
			>
				<Alert severity="error" onClose={() => setError("")}>
					{error}
				</Alert>
			</Snackbar>
		</WishlistContext.Provider>
	);
}

// Custom hook
export function useWishlist() {
	const context = useContext(WishlistContext);

	if (!context) {
		throw new Error("useWishlist must be used inside WishlistProvider");
	}

	return context;
}

// Favorite button
export function WishlistToggleButton({ product }) {
	const { user, busy, isSaved, toggle } = useWishlist();

	const navigate = useNavigate();

	const saved = isSaved(product.Id);

	function handleClick() {
		if (!user) {
			navigate("/login");
			return;
		}

		toggle(product.Id);
	}

	return (
		<IconButton
			aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
			aria-pressed={saved}
			title={saved ? "Remove from wishlist" : "Add to wishlist"}
			disabled={busy}
			onClick={handleClick}
			sx={{
				color: saved ? "#e53965" : "text.secondary",
				fontSize: 28,
			}}
		>
			{saved ? "♥" : "♡"}
		</IconButton>
	);
}

// Navigation wishlist counter
export function WishlistButton() {
	const { data } = useWishlist();

	return (
		<Button component={Link} to="/wishlist" sx={{ mr: 2 }}>
			<Badge badgeContent={data.itemCount} color="error">
				Wishlist
			</Badge>
		</Button>
	);
}

// Wishlist page
export function WishlistPage() {
	const { user, data, busy, cartBusy, error, remove, clear, moveToCart } =
		useWishlist();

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
				<Typography variant="h2" color="text.secondary">
					♡
				</Typography>

				<Typography variant="h4">Your wishlist is empty</Typography>

				<Typography color="text.secondary" sx={{ my: 2 }}>
					Save your favorite products here.
				</Typography>

				<Button component={Link} to="/" variant="contained">
					Explore products
				</Button>
			</Card>
		);
	}

	return (
		<>
			<Stack
				direction="row"
				justifyContent="space-between"
				alignItems="center"
				mb={3}
			>
				<Box>
					<Typography variant="h4" fontWeight={800}>
						My wishlist
					</Typography>

					<Typography color="text.secondary">
						{data.itemCount} saved products
					</Typography>
				</Box>

				<Button
					color="error"
					disabled={busy}
					onClick={() => {
						if (window.confirm("Clear your wishlist?")) {
							clear();
						}
					}}
				>
					Clear wishlist
				</Button>
			</Stack>

			{error && (
				<Alert severity="error" sx={{ mb: 2 }}>
					{error}
				</Alert>
			)}

			<Box
				sx={{
					display: "grid",
					gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))",
					gap: 3,
				}}
			>
				{data.items.map((item) => {
					const available = Boolean(item.Active) && Number(item.Stock) > 0;

					return (
						<Card key={item.Id}>
							<Box
								sx={{
									height: 200,
									bgcolor: "#e8e5ff",
									display: "grid",
									placeItems: "center",
									position: "relative",
								}}
							>
								<IconButton
									aria-label="Remove from wishlist"
									disabled={busy}
									onClick={() => remove(item.Id)}
									sx={{
										position: "absolute",
										top: 8,
										right: 8,
										bgcolor: "white",
										color: "#e53965",
										fontSize: 25,
									}}
								>
									♥
								</IconButton>

								{item.ImageUrl ? (
									<img
										src={item.ImageUrl}
										alt={item.Name}
										style={{
											maxWidth: "100%",
											maxHeight: 180,
											objectFit: "contain",
										}}
									/>
								) : (
									<Typography variant="h2">◈</Typography>
								)}
							</Box>

							<CardContent>
								<Typography variant="body2" color="text.secondary">
									{item.Category} · {item.Brand}
								</Typography>

								<Typography variant="h6" fontWeight={700}>
									{item.Name}
								</Typography>

								<Typography variant="h5" fontWeight={800} sx={{ my: 1 }}>
									{money(item.Price)}
								</Typography>

								<Typography color={available ? "success.main" : "error.main"}>
									{!item.Active
										? "Product unavailable"
										: available
											? `${item.Stock} in stock`
											: "Out of stock"}
								</Typography>

								<Stack spacing={1} mt={2}>
									<Button
										variant="contained"
										disabled={busy || cartBusy || !available}
										onClick={() => moveToCart(item.Id)}
									>
										Move to cart
									</Button>

									<Button
										component={Link}
										to={`/products/${item.ProductId}`}
										disabled={!item.Active}
									>
										View details
									</Button>

									<Button
										color="error"
										disabled={busy}
										onClick={() => remove(item.Id)}
									>
										Remove
									</Button>
								</Stack>
							</CardContent>
						</Card>
					);
				})}
			</Box>

			<Stack direction="row" spacing={2} mt={4}>
				<Button component={Link} to="/" variant="outlined">
					Continue shopping
				</Button>

				<Button component={Link} to="/cart" variant="contained">
					View shopping cart
				</Button>
			</Stack>
		</>
	);
}
