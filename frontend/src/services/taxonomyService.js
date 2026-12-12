import { api } from "./api.js";

const ALLOWED_RESOURCES = ["categories", "brands"];

function validateResource(resource) {
	if (!ALLOWED_RESOURCES.includes(resource)) {
		throw new Error("Unsupported taxonomy resource.");
	}

	return resource;
}

const taxonomyService = {
	async getAll(resource, signal) {
		const path = validateResource(resource);

		const response = await api.get(`/${path}`, { signal });

		return response.data;
	},

	async create(resource, name) {
		const path = validateResource(resource);

		const response = await api.post(`/${path}`, { name });

		return response.data;
	},

	async update(resource, id, name) {
		const path = validateResource(resource);

		const response = await api.put(`/${path}/${id}`, { name });

		return response.data;
	},

	async remove(resource, id) {
		const path = validateResource(resource);

		const response = await api.delete(`/${path}/${id}`);

		return response.data;
	},

	async getCategories(signal) {
		return taxonomyService.getAll("categories", signal);
	},

	async getBrands(signal) {
		return taxonomyService.getAll("brands", signal);
	},
};

export default taxonomyService;
