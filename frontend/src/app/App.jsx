import React from "react";

import { CssBaseline, ThemeProvider } from "@mui/material";

import useAuth from "../hooks/useAuth.js";

import { api } from "../services/api.js";

import theme from "../theme/theme.js";

import { CartProvider } from "../components/Cart.jsx";

import { WishlistProvider } from "../components/Wishlist.jsx";

import AppRoutes from "./routes.jsx";

export default function App() {
	const { user } = useAuth();

	return (
		<ThemeProvider theme={theme}>
			<CartProvider api={api} user={user}>
				<WishlistProvider api={api} user={user}>
					<CssBaseline />

					<AppRoutes />
				</WishlistProvider>
			</CartProvider>
		</ThemeProvider>
	);
}
