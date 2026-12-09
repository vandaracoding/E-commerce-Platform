import { Routes, Route } from "react-router-dom";

import useAuth from "../hooks/useAuth.js";

import { api } from "../services/api.js";

import { ROLE_GROUPS } from "../constants/roles.js";

import ProtectedRoute from "../components/ProtectedRoute.jsx";
import GuestRoute from "../components/GuestRoute.jsx";

import { CartPage } from "../components/Cart.jsx";

import { WishlistPage } from "../components/Wishlist.jsx";

import { CheckoutPage } from "../components/Checkout.jsx";

import {
	OrdersPage,
	OrderDetailPage,
	AdminOrdersPage,
} from "../components/Orders.jsx";

import { InventoryPage } from "../components/Inventory.jsx";

import UnauthorizedPage from "../pages/UnauthorizedPage.jsx";
import NotFoundPage from "../pages/NotFoundPage.jsx";

export default function AppRoutes({
	storefrontElement,
	productDetailElement,
	AuthForm,
	Manage,
}) {
	const { user } = useAuth();

	const userKey = user?.Id ?? "guest";

	return (
		<Routes>
			{/* =========================
                PUBLIC ROUTES
            ========================= */}

			<Route path="/" element={storefrontElement} />

			<Route path="/products/:id" element={productDetailElement} />

			<Route path="/unauthorized" element={<UnauthorizedPage />} />

			{/* =========================
                GUEST ROUTES
            ========================= */}

			<Route element={<GuestRoute />}>
				<Route path="/login" element={<AuthForm key="login" mode="login" />} />

				<Route
					path="/register"
					element={<AuthForm key="register" mode="register" />}
				/>
			</Route>

			{/* Password recovery routes */}

			<Route path="/forgot" element={<AuthForm key="forgot" mode="forgot" />} />

			<Route path="/reset" element={<AuthForm key="reset" mode="reset" />} />

			{/* =========================
                AUTHENTICATED ROUTES
            ========================= */}

			<Route
				element={<ProtectedRoute allowedRoles={ROLE_GROUPS.AUTHENTICATED} />}
			>
				<Route path="/cart" element={<CartPage />} />

				<Route path="/wishlist" element={<WishlistPage />} />

				<Route
					path="/checkout"
					element={<CheckoutPage key={userKey} api={api} user={user} />}
				/>

				<Route
					path="/orders"
					element={<OrdersPage key={userKey} api={api} user={user} />}
				/>

				<Route
					path="/orders/:id"
					element={<OrderDetailPage key={userKey} api={api} user={user} />}
				/>
			</Route>

			{/* =========================
                SELLER AND ADMIN ROUTES
            ========================= */}

			<Route
				element={
					<ProtectedRoute allowedRoles={ROLE_GROUPS.PRODUCT_MANAGEMENT} />
				}
			>
				<Route path="/manage" element={<Manage key={userKey} user={user} />} />
			</Route>

			{/* =========================
                ADMINISTRATOR ROUTES
            ========================= */}

			<Route element={<ProtectedRoute allowedRoles={ROLE_GROUPS.ADMIN_ONLY} />}>
				<Route
					path="/admin/orders"
					element={<AdminOrdersPage key={userKey} api={api} user={user} />}
				/>

				<Route
					path="/admin/inventory"
					element={<InventoryPage key={userKey} api={api} user={user} />}
				/>
			</Route>

			{/* =========================
                NOT FOUND ROUTE
            ========================= */}

			<Route path="*" element={<NotFoundPage />} />
		</Routes>
	);
}
