import { Box, Typography } from "@mui/material";

import useAuth from "../../hooks/useAuth.js";

export default function AdminDashboard() {
	const { user } = useAuth();

	return (
		<Box>
			<Typography variant="h4" fontWeight={800}>
				Dashboard
			</Typography>

			<Typography color="text.secondary" sx={{ mt: 2 }}>
				Welcome back, {user?.Name || "Administrator"}!
			</Typography>
		</Box>
	);
}
