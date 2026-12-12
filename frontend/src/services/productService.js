import { api } from "./api.js";

const productService = {
	async getById(id, signal) {
		const response = await api.get(`/products/${id}`, { signal });

		return response.data;
	},

	async getMine(signal) {
		const response = await api.get("/products/mine", { signal });

		return response.data;
	},

	async create(product) {
		const response = await api.post("/products", product);

		return response.data;
	},

	async update(id, product) {
		const response = await api.put(`/products/${id}`, product);

		return response.data;
	},

	async deactivate(id) {
		const response = await api.delete(`/products/${id}`);

		return response.data;
	},
};

export default productService;
