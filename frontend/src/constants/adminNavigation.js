export const ADMIN_NAVIGATION = [
	{
		label: "Dashboard",
		path: "/admin/dashboard",
		icon: "dashboard",
		description: "Administrator workspace overview",
	},
	{
		label: "Products",
		path: "/admin/products",
		icon: "products",
		description: "Manage products and catalog information",
	},
	{
		label: "Orders",
		path: "/admin/orders",
		icon: "orders",
		description: "Manage customer orders and payments",
	},
	{
		label: "Inventory",
		path: "/admin/inventory",
		icon: "inventory",
		description: "Manage stock and inventory movements",
	},
];

export const ADMIN_LAYOUT = Object.freeze({
	DRAWER_WIDTH: 250,
	COLLAPSED_DRAWER_WIDTH: 76,
	HEADER_HEIGHT: 64,
});
