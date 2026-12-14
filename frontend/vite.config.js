import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
	/* ==========================================
       1. Backend API Target
       ========================================== */

	const apiTarget =
		mode === "test" ? "http://localhost:4001" : "http://localhost:4000";

	/* ==========================================
       2. Shared API Proxy
       ========================================== */

	const proxy = {
		"/api": {
			target: apiTarget,
			changeOrigin: true,
		},
	};

	/* ==========================================
       3. Vite Configuration
       ========================================== */

	return {
		plugins: [react()],

		// Development environment
		server: {
			port: 5173,
			proxy,
		},

		// Production preview environment
		preview: {
			port: 4173,
			strictPort: true,
			proxy,
		},
	};
});
