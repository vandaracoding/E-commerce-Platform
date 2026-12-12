import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
	const apiTarget =
		mode === "test" ? "http://localhost:4001" : "http://localhost:4000";

	const proxy = {
		"/api": {
			target: apiTarget,
			changeOrigin: true,
		},
	};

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

			proxy: {
				"/api": {
					target: "http://localhost:4001",
					changeOrigin: true,
				},
			},
		},
	};
});
