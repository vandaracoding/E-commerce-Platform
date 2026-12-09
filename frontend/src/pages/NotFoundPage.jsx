import { Box, Button, Card, Typography } from "@mui/material";

import { Link } from "react-router-dom";

export default function NotFoundPage() {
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
					color="primary.main"
					sx={{
						fontSize: { xs: 80, sm: 110 },
						fontWeight: 900,
					}}
				>
					404
				</Typography>

				<Typography variant="h4" gutterBottom>
					Page Not Found
				</Typography>

				<Typography color="text.secondary" sx={{ mb: 4 }}>
					The page you are looking for does not exist or may have been moved.
				</Typography>

				<Button component={Link} to="/" variant="contained" size="large">
					Return to Storefront
				</Button>
			</Card>
		</Box>
	);
}
