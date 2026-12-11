import React from "react";

import {
	Alert,
	Box,
	Button,
	Card,
	MenuItem,
	Stack,
	TextField,
	Typography,
} from "@mui/material";

import { Link } from "react-router-dom";

export const EMPTY_PRODUCT = {
	Name: "",
	SKU: "",
	CategoryId: "",
	BrandId: "",
	Price: "",
	Description: "",
	ImageUrl: "",
};

export default function ProductForm({
	product,
	categories,
	brands,
	isAdmin,
	busy,
	onChange,
	onSubmit,
	onCancel,
}) {
	const editing = Boolean(product.Id);

	function field(name, label, props = {}) {
		return (
			<TextField
				label={label}
				value={product[name] ?? ""}
				onChange={(event) => onChange(name, event.target.value)}
				disabled={busy}
				fullWidth
				size="small"
				{...props}
			/>
		);
	}

	return (
		<Card sx={{ p: { xs: 2, md: 3 } }}>
			<Stack component="form" onSubmit={onSubmit} spacing={3}>
				<Typography variant="h6" fontWeight={800}>
					{editing ? "Edit product" : "Create new product"}
				</Typography>

				<Box
					sx={{
						display: "grid",
						gridTemplateColumns: {
							xs: "minmax(0, 1fr)",
							sm: "repeat(2, minmax(0, 1fr))",
						},
						gap: 2,
					}}
				>
					{field("Name", "Product name", {
						required: true,
					})}

					{field("SKU", "SKU", {
						required: true,
					})}

					<TextField
						select
						label="Category"
						value={product.CategoryId ?? ""}
						onChange={(event) => onChange("CategoryId", event.target.value)}
						required
						disabled={busy}
						size="small"
						fullWidth
					>
						{categories.map((category) => (
							<MenuItem key={category.Id} value={category.Id}>
								{category.Name}
							</MenuItem>
						))}
					</TextField>

					<TextField
						select
						label="Brand"
						value={product.BrandId ?? ""}
						onChange={(event) => onChange("BrandId", event.target.value)}
						disabled={busy}
						size="small"
						fullWidth
					>
						<MenuItem value="">No brand</MenuItem>

						{brands.map((brand) => (
							<MenuItem key={brand.Id} value={brand.Id}>
								{brand.Name}
							</MenuItem>
						))}
					</TextField>

					{field("Price", "Price (USD)", {
						type: "number",
						required: true,
						inputProps: {
							min: 0,
							step: "0.0001",
						},
					})}

					{field("ImageUrl", "Image URL")}
				</Box>

				{field("Description", "Description", {
					multiline: true,
					minRows: 4,
				})}

				{editing ? (
					<TextField
						label="Current stock"
						value={product.Stock ?? 0}
						slotProps={{
							input: {
								readOnly: true,
							},
						}}
						helperText={
							"Stock can only be changed through Inventory Management."
						}
						fullWidth
					/>
				) : (
					<Alert severity="info">
						New products start with zero stock. An administrator must receive
						stock through Inventory Management.
					</Alert>
				)}

				{isAdmin && (
					<Button component={Link} to="/admin/inventory" variant="outlined">
						Go to Inventory Management
					</Button>
				)}

				<Stack
					direction={{
						xs: "column",
						sm: "row",
					}}
					spacing={1}
				>
					<Button type="submit" variant="contained" disabled={busy}>
						{busy ? "Saving..." : editing ? "Update product" : "Create product"}
					</Button>

					<Button type="button" onClick={onCancel} disabled={busy}>
						Cancel
					</Button>
				</Stack>
			</Stack>
		</Card>
	);
}
