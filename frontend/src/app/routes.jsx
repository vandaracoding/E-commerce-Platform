import React from "react";

import { Routes, Route, Navigate } from "react-router-dom";

import useAuth from "../hooks/useAuth.js";

import { api } from "../services/api.js";

import { ROLES, ROLE_GROUPS } from "../constants/roles.js";

// Route protection

import ProtectedRoute from "../components/ProtectedRoute.jsx";

import GuestRoute from "../components/GuestRoute.jsx";

// Layouts

import StorefrontLayout from "../layouts/StorefrontLayout.jsx";

import AdminLayout from "../layouts/AdminLayout.jsx";

import SellerLayout from "../layouts/SellerLayout.jsx";

// Storefront pages

import StorefrontHome from "../pages/storefront/StorefrontHome.jsx";

import ProductDetailPage from "../pages/storefront/ProductDetailPage.jsx";

// Authentication pages

import LoginPage from "../pages/auth/LoginPage.jsx";

import RegisterPage from "../pages/auth/RegisterPage.jsx";

import ForgotPasswordPage from "../pages/auth/ForgotPasswordPage.jsx";

import ResetPasswordPage from "../pages/auth/ResetPasswordPage.jsx";

// Shared management pages

import ProductManagementPage from "../pages/shared/ProductManagementPage.jsx";

// Administrator pages

import AdminDashboard from "../pages/admin/AdminDashboard.jsx";

import CategoryManagementPage from "../pages/admin/CategoryManagementPage.jsx";

import BrandManagementPage from "../pages/admin/BrandManagementPage.jsx";

// Seller pages

import SellerDashboard from "../pages/seller/SellerDashboard.jsx";

// Existing shopping components

import { CartPage } from "../components/Cart.jsx";

import { WishlistPage } from "../components/Wishlist.jsx";

import { CheckoutPage } from "../components/Checkout.jsx";

import {
	OrdersPage,
	OrderDetailPage,
	AdminOrdersPage,
} from "../components/Orders.jsx";

import { InventoryPage } from "../components/Inventory.jsx";

// Error pages

import UnauthorizedPage from "../pages/UnauthorizedPage.jsx";

import NotFoundPage from "../pages/NotFoundPage.jsx";

export default function AppRoutes() {
	const { user } = useAuth();

	const userKey = user?.Id ?? "guest";

	return (
		<Routes>
			{/* =====================================
                CUSTOMER STOREFRONT
            ===================================== */}

			<Route element={<StorefrontLayout />}>
				<Route index element={<StorefrontHome />} />

				<Route path="/products/:id" element={<ProductDetailPage />} />

				{/* Guest-only routes */}

				<Route element={<GuestRoute />}>
					<Route path="/login" element={<LoginPage />} />

					<Route path="/register" element={<RegisterPage />} />
				</Route>

				{/* Password recovery */}

				<Route path="/forgot" element={<ForgotPasswordPage />} />

				<Route path="/reset" element={<ResetPasswordPage />} />

				{/* Authenticated shopping routes */}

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

				<Route path="/unauthorized" element={<UnauthorizedPage />} />

				<Route path="*" element={<NotFoundPage />} />
			</Route>

			{/* =====================================
                ADMINISTRATOR PORTAL
            ===================================== */}

			<Route
				path="/admin"
				element={<ProtectedRoute allowedRoles={ROLE_GROUPS.ADMIN_ONLY} />}
			>
				<Route element={<AdminLayout key={userKey} />}>
					<Route index element={<Navigate to="dashboard" replace />} />

					<Route path="dashboard" element={<AdminDashboard />} />

					<Route
						path="products"
						element={<ProductManagementPage key={userKey} />}
					/>

					<Route path="categories" element={<CategoryManagementPage />} />

					<Route path="brands" element={<BrandManagementPage />} />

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

			{/* =====================================
                SELLER CENTER
            ===================================== */}

			<Route
				path="/seller"
				element={<ProtectedRoute allowedRoles={ROLE_GROUPS.SELLER_ONLY} />}
			>
				<Route element={<SellerLayout key={userKey} />}>
					<Route index element={<Navigate to="dashboard" replace />} />

					<Route path="dashboard" element={<SellerDashboard key={userKey} />} />

					<Route
						path="products"
						element={<ProductManagementPage key={userKey} />}
					/>

					<Route path="*" element={<NotFoundPage />} />
				</Route>
			</Route>

			{/* =====================================
                LEGACY PRODUCT MANAGEMENT ROUTE
            ===================================== */}

			<Route
				path="/manage"
				element={
					<ProtectedRoute allowedRoles={ROLE_GROUPS.PRODUCT_MANAGEMENT}>
						<Navigate
							to={
								user?.Role === ROLES.ADMIN
									? "/admin/products"
									: "/seller/products"
							}
							replace
						/>
					</ProtectedRoute>
				}
			/>
		</Routes>
	);
}
