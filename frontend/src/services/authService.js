import api from "./api.js";

const authService = {
	async login(credentials) {
		const response = await api.post("/auth/login", credentials, {
			skipAuthRefresh: true,
		});

		return response.data;
	},

	async register(userData) {
		const response = await api.post("/auth/register", userData, {
			skipAuthRefresh: true,
		});

		return response.data;
	},

	async refresh(refreshToken) {
		const response = await api.post(
			"/auth/refresh",
			{ refreshToken },
			{ skipAuthRefresh: true },
		);

		return response.data;
	},

	async logout(refreshToken) {
		const response = await api.post(
			"/auth/logout",
			{ refreshToken },
			{ skipAuthRefresh: true },
		);

		return response.data;
	},

	async getCurrentUser() {
		const response = await api.get("/auth/me");

		return response.data;
	},

	async forgotPassword(data) {
		const response = await api.post("/auth/forgot", data, {
			skipAuthRefresh: true,
		});

		return response.data;
	},

	async resetPassword(data) {
		const response = await api.post("/auth/reset", data, {
			skipAuthRefresh: true,
		});

		return response.data;
	},
};

export default authService;
