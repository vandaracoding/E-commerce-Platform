import React, { useEffect, useState } from "react";
import AppRoutes from "./app/routes.jsx";
import { ROLES } from "./constants/roles.js";
import { createRoot } from "react-dom/client";
import {
	BrowserRouter,
	Link,
	useParams,
	useSearchParams,
	useNavigate,
	useLocation,
} from "react-router-dom";
import {
	CartProvider,
	CartButton,
	CartPage,
	AddToCartButton,
} from "./components/Cart.jsx";
import {
	ThemeProvider,
	CssBaseline,
	Container,
	Box,
	Typography,
	TextField,
	Card,
	CardContent,
	Alert,
	Button,
	Stack,
	MenuItem,
	Pagination,
} from "@mui/material";
import { api, getApiError } from "./services/api.js";
import authService from "./services/authService.js";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import useAuth from "./hooks/useAuth.js";
import theme from "./theme/theme.js";
import {
	WishlistProvider,
	WishlistButton,
	WishlistPage,
	WishlistToggleButton,
} from "./components/Wishlist.jsx";
const err = getApiError;
const money = (p) => "$" + Number(p).toFixed(2);
const field = (label, value, change, props = {}) => (
	<TextField
		size="small"
		label={label}
		value={value ?? ""}
		onChange={(e) => change(e.target.value)}
		{...props}
	/>
);
function Catalog() {
	const [filters, setFilters] = useState({
		search: "",
		category: "",
		brand: "",
		min: "",
		max: "",
		sort: "",
		page: 1,
	});
	const [data, setData] = useState({ rows: [], total: 0 });
	const [cats, setCats] = useState([]);
	const [brands, setBrands] = useState([]);
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(true);
	useEffect(() => {
		api
			.get("/categories")
			.then((r) => setCats(r.data))
			.catch(() => {});
		api
			.get("/brands")
			.then((r) => setBrands(r.data))
			.catch(() => {});
	}, []);
	useEffect(() => {
		const controller = new AbortController();
		setLoading(true);
		setError("");
		const timer = setTimeout(
			() =>
				api
					.get("/products", { params: filters, signal: controller.signal })
					.then((r) => setData(r.data))
					.catch((e) => {
						if (!controller.signal.aborted) setError(err(e));
					})
					.finally(() => {
						if (!controller.signal.aborted) setLoading(false);
					}),
			250,
		);
		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	}, [filters]);
	const set = (k, v) =>
		setFilters((f) => ({ ...f, [k]: v, page: k === "page" ? v : 1 }));
	return (
		<>
			<Box
				sx={{
					bgcolor: "#17152e",
					color: "white",
					p: { xs: 4, md: 8 },
					borderRadius: 4,
					mb: 4,
				}}
			>
				<Typography color="#b9afff" fontWeight={700}>
					THE NEXT GENERATION OF TECH
				</Typography>
				<Typography variant="h2" fontWeight={800}>
					Upgrade your everyday.
				</Typography>
				<Typography>
					Discover technology built for the way you live and work.
				</Typography>
			</Box>
			<Typography variant="h4" mb={2}>
				Explore products
			</Typography>
			<Stack direction="row" flexWrap="wrap" gap={2} mb={3}>
				{field("Search", filters.search, (v) => set("search", v))}
				{[
					["category", cats],
					["brand", brands],
				].map(([k, items]) => (
					<TextField
						key={k}
						select
						size="small"
						label={k}
						value={filters[k]}
						onChange={(e) => set(k, e.target.value)}
						sx={{ minWidth: 140 }}
					>
						<MenuItem value="">All</MenuItem>
						{items.map((i) => (
							<MenuItem key={i.Id} value={i.Id}>
								{i.Name}
							</MenuItem>
						))}
					</TextField>
				))}
				{field("Min price", filters.min, (v) => set("min", v), {
					type: "number",
				})}
				{field("Max price", filters.max, (v) => set("max", v), {
					type: "number",
				})}
				<TextField
					select
					size="small"
					label="Sort"
					value={filters.sort}
					onChange={(e) => set("sort", e.target.value)}
					sx={{ minWidth: 150 }}
				>
					{[
						["", "Newest"],
						["priceAsc", "Lowest price"],
						["priceDesc", "Highest price"],
						["name", "Name"],
					].map(([v, l]) => (
						<MenuItem key={v} value={v}>
							{l}
						</MenuItem>
					))}
				</TextField>
			</Stack>
			{error && <Alert severity="error">{error}</Alert>}
			{loading ? (
				<Typography>Loading…</Typography>
			) : (
				!error && (
					<>
						<Box
							sx={{
								display: "grid",
								gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))",
								gap: 2,
							}}
						>
							{data.rows.map((p) => (
								<Card key={p.Id} sx={{ position: "relative" }}>
									<Box
										sx={{
											position: "absolute",
											top: 8,
											right: 8,
											zIndex: 1,
											bgcolor: "white",
											borderRadius: "50%",
										}}
									>
										<WishlistToggleButton product={p} />
									</Box>

									<ProductImage p={p} />
									<CardContent>
										<Typography color="text.secondary">
											{p.Category} · {p.Brand}
										</Typography>
										<Typography variant="h6">{p.Name}</Typography>
										<Typography fontWeight={800}>{money(p.Price)}</Typography>
										<Typography>{p.Stock} in stock</Typography>
										<Button component={Link} to={"/products/" + p.Id}>
											View details
										</Button>

										<AddToCartButton product={p} />
									</CardContent>
								</Card>
							))}
						</Box>
						{!data.rows.length && (
							<Alert severity="info">No matching products</Alert>
						)}
						<Pagination
							sx={{ mt: 3 }}
							count={Math.max(1, Math.ceil(data.total / 12))}
							page={filters.page}
							onChange={(_, v) => set("page", v)}
						/>
					</>
				)
			)}
		</>
	);
}
function ProductImage({ p }) {
	return (
		<Box
			sx={{
				height: 180,
				bgcolor: "#e8e5ff",
				display: "grid",
				placeItems: "center",
			}}
		>
			{p.ImageUrl ? (
				<img
					src={p.ImageUrl}
					alt={p.Name}
					style={{ maxWidth: "100%", maxHeight: 180 }}
				/>
			) : (
				<Typography variant="h2">◈</Typography>
			)}
		</Box>
	);
}
function Detail() {
	const { id } = useParams();
	const [product, setProduct] = useState(null);
	const [error, setError] = useState("");
	useEffect(() => {
		setProduct(null);
		setError("");
		api
			.get("/products/" + id)
			.then((r) => setProduct(r.data))
			.catch((e) => setError(err(e)));
	}, [id]);
	if (error) return <Alert severity="error">{error}</Alert>;
	if (!product) return <Typography>Loading…</Typography>;
	return (
		<Card>
			<ProductImage p={product} />
			<CardContent>
				<Typography variant="h3">{product.Name}</Typography>
				<Typography>
					{product.Brand} · {product.Category} · {product.SKU}
				</Typography>
				<Typography variant="h4">{money(product.Price)}</Typography>
				<Typography>{product.Stock} in stock</Typography>
				<Typography sx={{ my: 2 }}>
					{product.Description || "No description available."}
				</Typography>
				<Stack spacing={2}>
					<Stack direction="row" spacing={2} alignItems="center">
						<AddToCartButton product={product} />

						<WishlistToggleButton product={product} />
					</Stack>

					<Button component={Link} to="/">
						Back to catalog
					</Button>
				</Stack>
			</CardContent>
		</Card>
	);
}
const authFields = {
	login: ["email", "password"],
	register: ["name", "email", "password"],
	forgot: ["email"],
	reset: ["password"],
};
const inputTypes = { email: "email", password: "password" };

function AuthForm({ mode }) {
	const { login, loading } = useAuth();

	const [values, setValues] = useState({});
	const [message, setMessage] = useState("");
	const [error, setError] = useState("");
	const [busy, setBusy] = useState(false);

	const [params] = useSearchParams();
	const navigate = useNavigate();
	const location = useLocation();

	const from = location.state?.from;

	const requestedPath = from?.pathname;

	const isSafePath =
		typeof requestedPath === "string" &&
		requestedPath.startsWith("/") &&
		!requestedPath.startsWith("//") &&
		!/[\\\u0000-\u0020]/.test(requestedPath) &&
		!["/login", "/register", "/unauthorized"].includes(
			requestedPath.toLowerCase().replace(/\/+$/, ""),
		);

	const safeSearch =
		typeof from?.search === "string" && from.search.startsWith("?")
			? from.search
			: "";

	const safeHash =
		typeof from?.hash === "string" && from.hash.startsWith("#")
			? from.hash
			: "";

	const returnPath = isSafePath
		? {
				pathname: requestedPath,
				search: safeSearch,
				hash: safeHash,
			}
		: "/";

	const submit = async (e) => {
		e.preventDefault();

		setError("");
		setMessage("");
		setBusy(true);

		try {
			const payload = {
				...values,
				token: params.get("token"),
			};

			switch (mode) {
				case "login": {
					const authenticatedUser = await login(payload);

					let defaultDestination = "/";

					if (authenticatedUser?.Role === ROLES.ADMIN) {
						defaultDestination = "/admin/dashboard";
					} else if (authenticatedUser?.Role === ROLES.SELLER) {
						defaultDestination = "/seller/dashboard";
					}

					const destination = isSafePath ? returnPath : defaultDestination;

					navigate(destination, {
						replace: true,
					});

					break;
				}

				case "register": {
					const data = await authService.register(payload);

					setMessage(data.message);
					break;
				}

				case "forgot": {
					const data = await authService.forgotPassword(payload);

					setMessage(data.message);
					break;
				}

				case "reset": {
					const data = await authService.resetPassword(payload);

					setMessage(data.message);
					break;
				}

				default:
					throw new Error("Unsupported authentication mode.");
			}
		} catch (e) {
			setError(err(e));
		} finally {
			setBusy(false);
		}
	};

	return (
		<Card sx={{ maxWidth: 460, mx: "auto", p: 3 }}>
			<Typography variant="h4" mb={3}>
				{
					{
						login: "Sign in",
						register: "Create account",
						forgot: "Forgot password",
						reset: "Reset password",
					}[mode]
				}
			</Typography>

			<Stack component="form" onSubmit={submit} gap={2}>
				{authFields[mode].map((k) => (
					<React.Fragment key={k}>
						{field(
							k,
							values[k],
							(v) =>
								setValues((x) => ({
									...x,
									[k]: v,
								})),
							{
								required: true,
								type: inputTypes[k] || "text",
							},
						)}
					</React.Fragment>
				))}

				{error && <Alert severity="error">{error}</Alert>}

				{message && <Alert severity="success">{message}</Alert>}

				<Button disabled={busy || loading} variant="contained" type="submit">
					{busy ? "Please wait..." : "Submit"}
				</Button>

				<Button component={Link} to="/forgot">
					Forgot password?
				</Button>

				<Button component={Link} to="/register">
					state={location.state}
					Create account
				</Button>

				<Button component={Link} to="/login">
					state={location.state}
					Sign in
				</Button>
			</Stack>
		</Card>
	);
}
const blank = {
	Name: "",
	SKU: "",
	CategoryId: "",
	BrandId: "",
	Price: "",
	Description: "",
	ImageUrl: "",
};
function Manage({ user }) {
	const [rows, setRows] = useState([]);
	const [cats, setCats] = useState([]);
	const [brands, setBrands] = useState([]);
	const [p, setP] = useState(blank);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");

	const load = async () => {
		setError("");

		try {
			const [r, c, b] = await Promise.all([
				api.get("/products/mine"),
				api.get("/categories"),
				api.get("/brands"),
			]);

			setRows(r.data);
			setCats(c.data);
			setBrands(b.data);
		} catch (e) {
			const status = e.response?.status;
			const endpoint = e.config?.url;

			const message =
				e.response?.data?.error ||
				e.response?.data?.message ||
				e.message ||
				"Unknown error";

			console.error("Product management request failed", {
				endpoint,
				status,
				message,
				code: e.code,
			});

			setError(
				`${endpoint || "API"} - ${
					status || "Network/Client Error"
				}: ${message}`,
			);
		}
	};

	useEffect(() => {
		if (user && user.Role !== "Customer") void load();
	}, [user]);
	if (!user || user.Role === "Customer")
		return (
			<Alert severity="warning">Seller or administrator access required.</Alert>
		);
	const action = async (fn) => {
		setError("");
		setNotice("");
		try {
			await fn();
			setNotice("Saved");
			await load();
		} catch (e) {
			setError(err(e));
		}
	};
	return (
		<>
			<Typography variant="h4" fontWeight={800} gutterBottom>
				{user.Role === ROLES.SELLER ? "My Products" : "Product Management"}
			</Typography>

			<Typography color="text.secondary" sx={{ mb: 2 }}>
				{user.Role === ROLES.SELLER
					? "Create and manage your own product catalog."
					: "Manage all active products and catalog information."}
			</Typography>
			{error && <Alert severity="error">{error}</Alert>}
			{notice && (
				<Alert severity="warning" onClose={clearNotice} sx={{ mb: 2 }}>
					{notice}
				</Alert>
			)}
			<Card sx={{ p: 3, my: 2 }}>
				<Stack
					component="form"
					gap={2}
					onSubmit={(e) => {
						e.preventDefault();

						void action(async () => {
							const payload = {
								Name: p.Name,
								SKU: p.SKU,
								CategoryId: p.CategoryId,
								BrandId: p.BrandId,
								Price: p.Price,
								Description: p.Description,
								ImageUrl: p.ImageUrl,
							};

							if (p.Id) {
								await api.put("/products/" + p.Id, payload);
							} else {
								await api.post("/products", payload);
							}

							setP(blank);
						});
					}}
				>
					<Typography variant="h6">{p.Id ? "Edit" : "New"} product</Typography>
					{Object.keys(blank).map((k) =>
						k === "CategoryId" || k === "BrandId" ? (
							<TextField
								key={k}
								select
								label={k}
								value={p[k] ?? ""}
								onChange={(e) => setP({ ...p, [k]: e.target.value })}
								required={k === "CategoryId"}
							>
								{k === "BrandId" && <MenuItem value="">None</MenuItem>}
								{(k === "CategoryId" ? cats : brands).map((i) => (
									<MenuItem key={i.Id} value={i.Id}>
										{i.Name}
									</MenuItem>
								))}
							</TextField>
						) : (
							<React.Fragment key={k}>
								{field(k, p[k], (v) => setP({ ...p, [k]: v }), {
									required: ["Name", "SKU", "Price"].includes(k),
									type: k === "Price" ? "number" : "text",
									inputProps: {
										step: k === "Price" ? "0.0001" : undefined,
									},
								})}
							</React.Fragment>
						),
					)}
					{p.Id ? (
						<TextField
							label="Current stock"
							value={p.Stock ?? 0}
							slotProps={{
								input: { readOnly: true },
							}}
							helperText="Stock can only be changed through Inventory Management."
							fullWidth
						/>
					) : (
						<Alert severity="info">
							New products start with zero stock. An administrator must receive
							stock through Inventory Management.
						</Alert>
					)}

					{user.Role === ROLES.ADMIN && (
						<Button component={Link} to="/admin/inventory" variant="outlined">
							Go to Inventory Management
						</Button>
					)}
					<Button type="submit" variant="contained">
						Save product
					</Button>
					<Button onClick={() => setP(blank)}>Clear</Button>
				</Stack>
			</Card>
			{rows.map((r) => (
				<Card key={r.Id} sx={{ p: 2, mb: 1 }}>
					<Stack
						direction={{
							xs: "column",
							sm: "row",
						}}
						alignItems={{
							xs: "stretch",
							sm: "center",
						}}
						gap={2}
					>
						<Box flex={1}>
							{r.Name} · {money(r.Price)} · {r.Stock} units
						</Box>
						<Button onClick={() => setP(r)}>Edit</Button>
						<Button
							color="error"
							onClick={() => {
								if (window.confirm("Deactivate this product?"))
									void action(() => api.delete("/products/" + r.Id));
							}}
						>
							Delete
						</Button>
					</Stack>
				</Card>
			))}
			{user.Role === ROLES.ADMIN &&
				[
					["categories", cats],
					["brands", brands],
				].map(([path, items]) => (
					<Taxonomy key={path} path={path} items={items} action={action} />
				))}
		</>
	);
}
function Taxonomy({ path, items, action }) {
	const [name, setName] = useState("");
	const [id, setId] = useState(null);
	return (
		<Card sx={{ p: 2, my: 2 }}>
			<Typography variant="h6">{path}</Typography>
			<Stack
				direction="row"
				component="form"
				gap={1}
				onSubmit={(e) => {
					e.preventDefault();
					action(async () => {
						await (id
							? api.put("/" + path + "/" + id, { name })
							: api.post("/" + path, { name }));
						setName("");
						setId(null);
					});
				}}
			>
				{field("Name", name, setName, { required: true })}
				<Button type="submit">Save</Button>
				<Button
					onClick={() => {
						setName("");
						setId(null);
					}}
				>
					Clear
				</Button>
			</Stack>
			{items.map((i) => (
				<Stack key={i.Id} direction="row" alignItems="center">
					<Box flex={1}>{i.Name}</Box>
					<Button
						onClick={() => {
							setId(i.Id);
							setName(i.Name);
						}}
					>
						Edit
					</Button>
					<Button
						color="error"
						onClick={() => {
							if (window.confirm("Delete " + i.Name + "?"))
								action(() => api.delete("/" + path + "/" + i.Id));
						}}
					>
						Delete
					</Button>
				</Stack>
			))}
		</Card>
	);
}

function App() {
	const { user, logout, loading, notice, clearNotice } = useAuth();

	const location = useLocation();

	const pathname = location.pathname.toLowerCase();

	const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");

	const isSellerPath =
		pathname === "/seller" || pathname.startsWith("/seller/");

	const isPortalPath = isAdminPath || isSellerPath;

	return (
		<ThemeProvider theme={theme}>
			<CartProvider api={api} user={user}>
				<WishlistProvider api={api} user={user}>
					<CssBaseline />

					{/* Storefront header */}

					{!isPortalPath && (
						<Box
							sx={{
								bgcolor: "white",
								py: 2,
								borderBottom: "1px solid #ddd",
							}}
						>
							<Container>
								<Stack
									direction="row"
									flexWrap="wrap"
									alignItems="center"
									gap={1}
								>
									<Typography
										component={Link}
										to="/"
										sx={{
											textDecoration: "none",
											color: "inherit",
											flex: 1,
										}}
										variant="h5"
										fontWeight={900}
									>
										◈ PrismTech
									</Typography>

									{user ? (
										<>
											<WishlistButton />

											<CartButton />

											<Button component={Link} to="/orders">
												My Orders
											</Button>

											<Typography>
												{user.Name}
												{" · "}
												{user.Role}
											</Typography>

											{/* Seller portal */}

											{user.Role === ROLES.SELLER && (
												<Button
													component={Link}
													to="/seller/dashboard"
													variant="contained"
												>
													Seller Center
												</Button>
											)}

											{/* Administrator portal */}

											{user.Role === ROLES.ADMIN && (
												<Button
													component={Link}
													to="/admin/dashboard"
													variant="contained"
												>
													Admin Portal
												</Button>
											)}

											<Button onClick={logout} disabled={loading}>
												{loading ? "Please wait..." : "Logout"}
											</Button>
										</>
									) : (
										<>
											<Button component={Link} to="/login">
												Sign in
											</Button>

											<Button
												component={Link}
												to="/register"
												variant="contained"
											>
												Register
											</Button>
										</>
									)}
								</Stack>
							</Container>
						</Box>
					)}

					{/* Main routes */}

					<Container
						maxWidth={isPortalPath ? false : "lg"}
						disableGutters={isPortalPath}
						sx={{
							py: isPortalPath ? 0 : 4,
						}}
					>
						{!isPortalPath && notice && (
							<Alert severity="warning" onClose={clearNotice} sx={{ mb: 2 }}>
								{notice}
							</Alert>
						)}

						<AppRoutes
							storefrontElement={<Catalog />}
							productDetailElement={<Detail />}
							AuthForm={AuthForm}
							Manage={Manage}
						/>
					</Container>
				</WishlistProvider>
			</CartProvider>
		</ThemeProvider>
	);
}
createRoot(document.getElementById("root")).render(
	<BrowserRouter>
		<AuthProvider>
			<App />
		</AuthProvider>
	</BrowserRouter>,
);
