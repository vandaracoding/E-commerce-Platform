import React, { useEffect, useState } from "react";

import {
	AppBar,
	Badge,
	Box,
	Button,
	Container,
	Drawer,
	IconButton,
	List,
	ListItemButton,
	ListItemText,
	Menu,
	MenuItem,
	Stack,
	TextField,
	Toolbar,
	Typography,
} from "@mui/material";

import { Link, useLocation, useNavigate } from "react-router-dom";

import useAuth from "../../hooks/useAuth.js";
import { ROLES } from "../../constants/roles.js";
import { useCart } from "../Cart.jsx";
import { useWishlist } from "../Wishlist.jsx";

export default function StorefrontHeader({ categories = [] }) {
	const { user, logout, loading } = useAuth();

	const { data: cart } = useCart();
	const { data: wishlist } = useWishlist();

	const navigate = useNavigate();
	const location = useLocation();

	const [search, setSearch] = useState("");
	const [drawerOpen, setDrawerOpen] = useState(false);
	const [anchor, setAnchor] = useState(null);

	useEffect(() => {
		const params = new URLSearchParams(location.search);

		setSearch(location.pathname === "/" ? params.get("search") || "" : "");

		setDrawerOpen(false);
		setAnchor(null);
	}, [location.pathname, location.search]);

	const workspace =
		user?.Role === ROLES.ADMIN
			? "/admin"
			: user?.Role === ROLES.SELLER
				? "/seller"
				: null;

	function handleSearch(event) {
		event.preventDefault();

		const params = new URLSearchParams();

		if (search.trim()) {
			params.set("search", search.trim());
		}

		const query = params.toString();

		navigate(query ? `/?${query}` : "/");
	}

	async function handleLogout() {
		setAnchor(null);
		setDrawerOpen(false);

		await logout();

		navigate("/", { replace: true });
	}

	return (
		<>
			<Box
				sx={{
					bgcolor: "secondary.main",
					color: "white",
					textAlign: "center",
					py: 0.8,
					px: 2,
				}}
			>
				<Typography variant="caption">
					Discover technology for your everyday life
				</Typography>
			</Box>

			<AppBar
				position="sticky"
				color="inherit"
				elevation={0}
				sx={{
					borderBottom: "1px solid",
					borderColor: "divider",
					bgcolor: "background.paper",
				}}
			>
				<Container maxWidth="xl">
					<Toolbar
						disableGutters
						sx={{
							gap: 1.5,
							flexWrap: "wrap",
							py: 1.5,
						}}
					>
						<IconButton
							aria-label="Open navigation"
							onClick={() => setDrawerOpen(true)}
							sx={{
								display: {
									xs: "inline-flex",
									md: "none",
								},
							}}
						>
							☰
						</IconButton>

						<Typography
							component={Link}
							to="/"
							variant="h5"
							fontWeight={900}
							sx={{
								textDecoration: "none",
								color: "primary.main",
								whiteSpace: "nowrap",
								fontSize: {
									xs: "1.25rem",
									md: "1.6rem",
								},
							}}
						>
							◈ PrismTech
						</Typography>

						<Box
							component="form"
							onSubmit={handleSearch}
							sx={{
								display: "flex",
								gap: 1,
								flex: 1,
								minWidth: 0,
								order: { xs: 3, md: 0 },
								flexBasis: {
									xs: "100%",
									md: "auto",
								},
								mx: { md: 3 },
							}}
						>
							<TextField
								fullWidth
								size="small"
								placeholder="Search products..."
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								inputProps={{
									"aria-label": "Search products",
								}}
							/>

							<Button type="submit" variant="contained">
								Search
							</Button>
						</Box>

						<Stack
							direction="row"
							alignItems="center"
							spacing={0.5}
							sx={{ ml: "auto" }}
						>
							<IconButton
								component={Link}
								to="/wishlist"
								aria-label={`Wishlist, ${user ? wishlist.itemCount : 0} items`}
							>
								<Badge
									badgeContent={user ? wishlist.itemCount : 0}
									color="error"
								>
									<Box component="span" sx={{ fontSize: 27 }}>
										♡
									</Box>
								</Badge>
							</IconButton>

							<IconButton
								component={Link}
								to="/cart"
								aria-label={`Shopping cart, ${
									user ? cart.totalQuantity : 0
								} items`}
							>
								<Badge
									badgeContent={user ? cart.totalQuantity : 0}
									color="primary"
								>
									<Box component="span">🛒</Box>
								</Badge>
							</IconButton>

							{user ? (
								<Button
									onClick={(e) => setAnchor(e.currentTarget)}
									aria-haspopup="menu"
									aria-expanded={Boolean(anchor)}
									sx={{
										maxWidth: 150,
										minWidth: 0,
									}}
								>
									<Typography noWrap variant="body2">
										{user.Name} ▾
									</Typography>
								</Button>
							) : (
								<Button component={Link} to="/login" variant="outlined">
									Sign in
								</Button>
							)}
						</Stack>
					</Toolbar>
				</Container>
			</AppBar>

			<Menu
				anchorEl={anchor}
				open={Boolean(anchor)}
				onClose={() => setAnchor(null)}
			>
				<MenuItem disabled>{user?.Role}</MenuItem>

				<MenuItem component={Link} to="/orders">
					My orders
				</MenuItem>

				<MenuItem component={Link} to="/wishlist">
					My wishlist
				</MenuItem>

				<MenuItem component={Link} to="/cart">
					Shopping cart
				</MenuItem>

				{workspace && (
					<MenuItem component={Link} to={workspace}>
						{user.Role} workspace
					</MenuItem>
				)}

				<MenuItem disabled={loading} onClick={handleLogout}>
					Logout
				</MenuItem>
			</Menu>

			<Drawer
				anchor="left"
				open={drawerOpen}
				onClose={() => setDrawerOpen(false)}
			>
				<Box
					sx={{
						width: "min(300px, 85vw)",
						p: 2,
					}}
				>
					<Stack
						direction="row"
						justifyContent="space-between"
						alignItems="center"
					>
						<Typography variant="h6" fontWeight={800}>
							PrismTech
						</Typography>

						<IconButton
							aria-label="Close navigation"
							onClick={() => setDrawerOpen(false)}
						>
							×
						</IconButton>
					</Stack>

					<List>
						<ListItemButton
							component={Link}
							to="/"
							onClick={() => setDrawerOpen(false)}
						>
							<ListItemText primary="All products" />
						</ListItemButton>

						{categories.map((category) => (
							<ListItemButton
								key={category.Id}
								component={Link}
								to={`/?category=${category.Id}`}
								onClick={() => setDrawerOpen(false)}
							>
								<ListItemText primary={category.Name} />
							</ListItemButton>
						))}

						<ListItemButton
							component={Link}
							to="/orders"
							onClick={() => setDrawerOpen(false)}
						>
							<ListItemText primary="My orders" />
						</ListItemButton>

						{workspace && (
							<ListItemButton
								component={Link}
								to={workspace}
								onClick={() => setDrawerOpen(false)}
							>
								<ListItemText primary={`${user.Role} workspace`} />
							</ListItemButton>
						)}

						{!user && (
							<ListItemButton
								component={Link}
								to="/register"
								onClick={() => setDrawerOpen(false)}
							>
								<ListItemText primary="Create account" />
							</ListItemButton>
						)}

						{user && (
							<ListItemButton disabled={loading} onClick={handleLogout}>
								<ListItemText primary="Logout" />
							</ListItemButton>
						)}
					</List>
				</Box>
			</Drawer>
		</>
	);
}
