import axios from "axios";

let accessToken = null;

// Shared Axios instance
export const api = axios.create({
	baseURL: import.meta.env.VITE_API_URL || "/api",
	timeout: 15000,
});

// Update the access token after login or token refresh
export function setAccessToken(token) {
	accessToken = token || null;
}

// Clear the access token after logout or session expiration
export function clearAccessToken() {
	accessToken = null;
}

// Automatically attach JWT to outgoing requests
api.interceptors.request.use(
	(config) => {
		if (accessToken) {
			config.headers.Authorization = `Bearer ${accessToken}`;
		} else {
			delete config.headers.Authorization;
		}

		return config;
	},
	(error) => Promise.reject(error),
);

// Standard API error handling
export function getApiError(error) {
	const message = error?.response?.data?.error;

	if (typeof message === "string" && message.trim()) {
		return message;
	}

	if (error?.code === "ECONNABORTED") {
		return "The request timed out. Please try again.";
	}

	return "Cannot connect to the API";
}

export default api;
