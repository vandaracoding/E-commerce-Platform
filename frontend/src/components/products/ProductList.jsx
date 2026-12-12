import React from "react";

import {
	Alert,
	Box,
	Button,
	Card,
	Chip,
	Stack,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	Typography,
} from "@mui/material";

import { Link } from "react-router-dom";

import { formatCurrency } from "../../utils/formatters.js";

export default function ProductList({ products = [], busy, onEdit, onDelete }) {
	if (!products.length) {
		return <Alert severity="info">No matching products.</Alert>;
	}

	return (
		<Card>
			<TableContainer>
				<Table sx={{ minWidth: 750 }}>
					<TableHead>
						<TableRow>
							<TableCell>Product</TableCell>
							<TableCell>SKU</TableCell>
							<TableCell>Category</TableCell>
							<TableCell align="right">Price</TableCell>
							<TableCell align="right">Stock</TableCell>
							<TableCell>Status</TableCell>
							<TableCell align="right">Actions</TableCell>
						</TableRow>
					</TableHead>

					<TableBody>
						{products.map((product) => {
							const stock = Number(product.Stock);

							return (
								<TableRow key={product.Id} hover>
									<TableCell>
										<Box>
											<Typography
												component={Link}
												to={`/products/${product.Id}`}
												fontWeight={700}
												sx={{
													color: "text.primary",
													textDecoration: "none",
												}}
											>
												{product.Name}
											</Typography>

											<Typography
												variant="caption"
												display="block"
												color="text.secondary"
											>
												{product.Brand || "No brand"}
											</Typography>
										</Box>
									</TableCell>

									<TableCell>{product.SKU}</TableCell>

									<TableCell>{product.Category}</TableCell>

									<TableCell align="right">
										{formatCurrency(product.Price)}
									</TableCell>

									<TableCell align="right">{stock}</TableCell>

									<TableCell>
										<Chip
											size="small"
											label={stock > 0 ? "In stock" : "Out of stock"}
											color={stock > 0 ? "success" : "default"}
										/>
									</TableCell>

									<TableCell align="right">
										<Stack
											direction="row"
											justifyContent="flex-end"
											spacing={0.5}
										>
											<Button
												size="small"
												disabled={busy}
												onClick={() => onEdit(product)}
											>
												Edit
											</Button>

											<Button
												size="small"
												color="error"
												disabled={busy}
												onClick={() => onDelete(product)}
											>
												Deactivate
											</Button>
										</Stack>
									</TableCell>
								</TableRow>
							);
						})}
					</TableBody>
				</Table>
			</TableContainer>
		</Card>
	);
}
