import { Box, Button, Card, Chip, Stack, Typography } from "@mui/material";

import { Link, useLocation } from "react-router-dom";

import useAuth from "../hooks/useAuth.js";

export default function UnauthorizedPage() {
	const { user } = useAuth();

	const location = useLocation();

	const requestedPath = location.state?.from;

	return (
		<Box
			sx={{
				minHeight: "65vh",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				px: 2,
			}}
		>
			<Card
				sx={{
					width: "100%",
					maxWidth: 600,
					p: { xs: 3, sm: 5 },
					textAlign: "center",
				}}
			>
				<Typography
					variant="h1"
					color="error.main"
					sx={{
						fontSize: { xs: 80, sm: 110 },
						fontWeight: 900,
					}}
				>
					403
				</Typography>

				<Typography variant="h4" gutterBottom>
					Access Denied
				</Typography>

				<Typography color="text.secondary" sx={{ mb: 3 }}>
					You do not have permission to access this page. Please contact an
					administrator if you believe this is an error.
				</Typography>

				{user && (
					<Chip
						label={`Current role: ${user.Role}`}
						color="warning"
						variant="outlined"
						sx={{ mb: 2 }}
					/>
				)}

				{typeof requestedPath === "string" && (
					<Typography
						variant="body2"
						color="text.secondary"
						sx={{
							mb: 3,
							overflowWrap: "anywhere",
						}}
					>
						Requested page: {requestedPath}
					</Typography>
				)}

				<Stack
					direction={{ xs: "column", sm: "row" }}
					spacing={2}
					justifyContent="center"
				>
					<Button component={Link} to="/" variant="contained">
						Back to Home
					</Button>

					<Button component={Link} to="/orders" variant="outlined">
						My Orders
					</Button>
				</Stack>
			</Card>
		</Box>
	);
}
