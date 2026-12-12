import axios from "axios";

let accessToken = null;
let refreshHandler = null;
let sessionVersion = 0;
let refreshPromise = null;

export const api = axios.create({
	baseURL: import.meta.env.VITE_API_URL || "/api",
	timeout: 15000,
});

export function setAccessToken(token) {
	accessToken = token || null;
}

export function clearAccessToken() {
	accessToken = null;
}

export function invalidateSession() {
	sessionVersion += 1;
	clearAccessToken();
}

export function setRefreshHandler(handler) {
	refreshHandler = handler;
}

// Request interceptor
api.interceptors.request.use(
	(config) => {
		// Prevent an old request from being replayed
		// under a different authenticated account.
		if (
			config._sessionVersion !== undefined &&
			config._sessionVersion !== sessionVersion
		) {
			return Promise.reject(new axios.CanceledError("Session changed"));
		}

		config._sessionVersion = sessionVersion;
		config._sentAccessToken = accessToken;

		if (accessToken) {
			config.headers.Authorization = `Bearer ${accessToken}`;
		} else {
			delete config.headers.Authorization;
		}

		return config;
	},
	(error) => Promise.reject(error),
);

// Response interceptor
api.interceptors.response.use(
	(response) => response,

	async (error) => {
		const originalRequest = error.config;

		if (
			error.response?.status !== 401 ||
			!originalRequest ||
			originalRequest._retry ||
			originalRequest.skipAuthRefresh ||
			!originalRequest._sentAccessToken ||
			!refreshHandler ||
			originalRequest._sessionVersion !== sessionVersion
		) {
			throw error;
		}

		originalRequest._retry = true;

		// Another request may have already refreshed
		// the access token.
		if (accessToken === originalRequest._sentAccessToken) {
			// Share one in-flight refresh between concurrent 401s so a
			// rotating refresh token is not consumed more than once.
			if (!refreshPromise) {
				refreshPromise = Promise.resolve(refreshHandler()).finally(() => {
					refreshPromise = null;
				});
			}
			await refreshPromise;
		}

		if (!accessToken || originalRequest._sessionVersion !== sessionVersion) {
			throw error;
		}

		originalRequest.headers.Authorization = `Bearer ${accessToken}`;

		return api(originalRequest);
	},
);

export function getApiError(error) {
	const message = error?.response?.data?.error;

	if (typeof message === "string" && message.trim()) {
		return message;
	}

	if (axios.isCancel(error)) {
		return "The request was cancelled.";
	}

	if (error?.code === "ECONNABORTED") {
		return "The request timed out. Please try again.";
	}

	switch (error?.response?.status) {
		case 400:
			return "Invalid request.";

		case 401:
			return "Authentication required. Please sign in.";

		case 403:
			return "You do not have permission.";

		case 404:
			return "The requested resource was not found.";

		case 500:
			return "An internal server error occurred.";

		default:
			return error?.response
				? "An unexpected error occurred."
				: "Cannot connect to the API";
	}
}

export default api;
