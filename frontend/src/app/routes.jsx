import { Routes, Route, Navigate } from "react-router-dom";

import useAuth from "../hooks/useAuth.js";

import { api } from "../services/api.js";

import { ROLES, ROLE_GROUPS } from "../constants/roles.js";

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

import AdminLayout from "../layouts/AdminLayout.jsx";

import AdminDashboard from "../pages/admin/AdminDashboard.jsx";

import SellerLayout from "../layouts/SellerLayout.jsx";

import SellerDashboard from "../pages/seller/SellerDashboard.jsx";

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
			{/* PUBLIC ROUTES */}

			<Route path="/" element={storefrontElement} />

			<Route path="/products/:id" element={productDetailElement} />

			<Route path="/unauthorized" element={<UnauthorizedPage />} />

			{/* GUEST ROUTES */}

			<Route element={<GuestRoute />}>
				<Route path="/login" element={<AuthForm key="login" mode="login" />} />

				<Route
					path="/register"
					element={<AuthForm key="register" mode="register" />}
				/>
			</Route>

			<Route path="/forgot" element={<AuthForm key="forgot" mode="forgot" />} />

			<Route path="/reset" element={<AuthForm key="reset" mode="reset" />} />

			{/* AUTHENTICATED COMMERCE ROUTES */}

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

			{/* LEGACY MANAGEMENT ROUTE */}

			<Route
				element={
					<ProtectedRoute allowedRoles={ROLE_GROUPS.PRODUCT_MANAGEMENT} />
				}
			>
				<Route
					path="/manage"
					element={
						<Navigate
							to={
								user?.Role === ROLES.ADMIN
									? "/admin/products"
									: "/seller/products"
							}
							replace
						/>
					}
				/>
			</Route>

			{/* ADMINISTRATOR PORTAL */}

			<Route
				path="/admin"
				element={<ProtectedRoute allowedRoles={ROLE_GROUPS.ADMIN_ONLY} />}
			>
				<Route element={<AdminLayout key={userKey} />}>
					<Route index element={<Navigate to="dashboard" replace />} />

					<Route path="dashboard" element={<AdminDashboard />} />

					<Route
						path="products"
						element={<Manage key={userKey} user={user} />}
					/>

					<Route
						path="orders"
						element={<AdminOrdersPage key={userKey} api={api} user={user} />}
					/>

					<Route
						path="inventory"
						element={<InventoryPage key={userKey} api={api} user={user} />}
					/>

					<Route path="*" element={<NotFoundPage />} />
				</Route>
			</Route>

			{/* SELLER PORTAL */}

			<Route
				path="/seller"
				element={<ProtectedRoute allowedRoles={ROLE_GROUPS.SELLER_ONLY} />}
			>
				<Route element={<SellerLayout key={userKey} />}>
					<Route index element={<Navigate to="dashboard" replace />} />

					<Route path="dashboard" element={<SellerDashboard key={userKey} />} />

					<Route
						path="products"
						element={<Manage key={userKey} user={user} />}
					/>

					<Route path="*" element={<NotFoundPage />} />
				</Route>
			</Route>

			{/* GLOBAL NOT FOUND */}

			<Route path="*" element={<NotFoundPage />} />
		</Routes>
	);
}
