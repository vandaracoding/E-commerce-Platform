export const ROLES = Object.freeze({
	ADMIN: "Administrator",
	SELLER: "Seller",
	CUSTOMER: "Customer",
});

export const ROLE_GROUPS = Object.freeze({
	ADMIN_ONLY: Object.freeze([ROLES.ADMIN]),

	SELLER_ONLY: Object.freeze([ROLES.SELLER]),

	CUSTOMER_ONLY: Object.freeze([ROLES.CUSTOMER]),

	PRODUCT_MANAGEMENT: Object.freeze([ROLES.ADMIN, ROLES.SELLER]),

	AUTHENTICATED: Object.freeze([ROLES.ADMIN, ROLES.SELLER, ROLES.CUSTOMER]),
});

export function isAllowedRole(userRole, allowedRoles = []) {
	if (!userRole) {
		return false;
	}

	return allowedRoles.includes(userRole);
}
