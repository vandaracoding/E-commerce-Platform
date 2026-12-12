import { api } from "./api.js";

const storefrontService = {
	async getProducts(filters = {}, signal) {
		const params = Object.fromEntries(
			Object.entries(filters).filter(
				([, value]) => value !== "" && value !== null && value !== undefined,
			),
		);

		const response = await api.get("/products", {
			params,
			signal,
		});

		return response.data;
	},

	async getProduct(id, signal) {
		const response = await api.get(`/products/${id}`, { signal });

		return response.data;
	},

	async getCategories(signal) {
		const response = await api.get("/categories", {
			signal,
		});

		return response.data;
	},

	async getBrands(signal) {
		const response = await api.get("/brands", {
			signal,
		});

		return response.data;
	},
};

export default storefrontService;
