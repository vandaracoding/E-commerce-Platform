import api from "./api.js";

async function getMyProducts({ signal } = {}) {
	const response = await api.get("/products/mine", { signal });

	if (!Array.isArray(response.data)) {
		throw new Error("Invalid product response from the server.");
	}

	return response.data;
}

export function calculateProductStats(products) {
	const stats = {
		activeProducts: 0,
		inStock: 0,
		lowStock: 0,
		outOfStock: 0,
		totalUnits: 0,
	};

	for (const product of products) {
		const stock = Number(product.Stock ?? 0);

		const minimumStock = Number(product.MinimumStock ?? 0);

		if (
			!Number.isFinite(stock) ||
			!Number.isFinite(minimumStock) ||
			stock < 0 ||
			minimumStock < 0
		) {
			throw new Error("Invalid inventory information.");
		}

		stats.activeProducts += 1;

		stats.totalUnits += stock;

		if (stock === 0) {
			stats.outOfStock += 1;
		} else if (stock <= minimumStock) {
			stats.lowStock += 1;
		} else {
			stats.inStock += 1;
		}
	}

	return stats;
}

async function getDashboard({ signal } = {}) {
	const products = await getMyProducts({
		signal,
	});

	return {
		products,
		stats: calculateProductStats(products),
	};
}

const sellerService = {
	getMyProducts,
	getDashboard,
};

export default sellerService;
