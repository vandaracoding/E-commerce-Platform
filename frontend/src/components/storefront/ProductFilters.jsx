import React, { useEffect, useState } from "react";

import {
	Alert,
	Box,
	Button,
	Card,
	Divider,
	Drawer,
	IconButton,
	MenuItem,
	Stack,
	TextField,
	Typography,
} from "@mui/material";

export default function ProductFilters({
	filters,
	categories,
	brands,
	onApply,
	onReset,
	mobileOpen,
	onClose,
}) {
	const [draft, setDraft] = useState(filters);

	useEffect(() => {
		setDraft(filters);
	}, [filters]);

	function change(key, value) {
		setDraft((previous) => ({
			...previous,
			[key]: value,
		}));
	}

	const invalidPrice =
		(draft.min !== "" &&
			(!Number.isFinite(Number(draft.min)) || Number(draft.min) < 0)) ||
		(draft.max !== "" &&
			(!Number.isFinite(Number(draft.max)) || Number(draft.max) < 0)) ||
		(draft.min !== "" &&
			draft.max !== "" &&
			Number(draft.min) > Number(draft.max));

	function submit(event) {
		event.preventDefault();

		if (invalidPrice) return;

		onApply(draft);
		onClose();
	}

	function reset() {
		onReset();
		onClose();
	}

	function renderFields(prefix) {
		return (
			<Stack component="form" onSubmit={submit} spacing={2.5}>
				<Stack
					direction="row"
					alignItems="center"
					justifyContent="space-between"
				>
					<Typography variant="h6" fontWeight={800}>
						Filters
					</Typography>

					<Button size="small" onClick={reset}>
						Reset
					</Button>
				</Stack>

				<Divider />

				<TextField
					id={`${prefix}-search`}
					label="Search"
					size="small"
					value={draft.search}
					onChange={(e) => change("search", e.target.value)}
					fullWidth
				/>

				<TextField
					id={`${prefix}-category`}
					select
					label="Category"
					size="small"
					value={draft.category}
					onChange={(e) => change("category", e.target.value)}
					fullWidth
				>
					<MenuItem value="">All categories</MenuItem>

					{categories.map((category) => (
						<MenuItem key={category.Id} value={String(category.Id)}>
							{category.Name}
						</MenuItem>
					))}
				</TextField>

				<TextField
					id={`${prefix}-brand`}
					select
					label="Brand"
					size="small"
					value={draft.brand}
					onChange={(e) => change("brand", e.target.value)}
					fullWidth
				>
					<MenuItem value="">All brands</MenuItem>

					{brands.map((brand) => (
						<MenuItem key={brand.Id} value={String(brand.Id)}>
							{brand.Name}
						</MenuItem>
					))}
				</TextField>

				<Divider />

				<Typography fontWeight={700}>Price range (USD)</Typography>

				<TextField
					id={`${prefix}-min`}
					type="number"
					size="small"
					label="Minimum price"
					value={draft.min}
					inputProps={{
						min: 0,
						step: "0.01",
					}}
					onChange={(e) => change("min", e.target.value)}
					fullWidth
				/>

				<TextField
					id={`${prefix}-max`}
					type="number"
					size="small"
					label="Maximum price"
					value={draft.max}
					inputProps={{
						min: 0,
						step: "0.01",
					}}
					onChange={(e) => change("max", e.target.value)}
					fullWidth
				/>

				{invalidPrice && (
					<Alert severity="warning">Enter a valid price range.</Alert>
				)}

				<Button
					type="submit"
					variant="contained"
					disabled={invalidPrice}
					fullWidth
				>
					Apply filters
				</Button>
			</Stack>
		);
	}

	return (
		<>
			<Card
				component="aside"
				sx={{
					display: {
						xs: "none",
						md: "block",
					},
					p: 2.5,
					alignSelf: "start",
				}}
			>
				{renderFields("desktop")}
			</Card>

			<Drawer anchor="left" open={mobileOpen} onClose={onClose}>
				<Box
					sx={{
						width: "min(320px, 90vw)",
						p: 3,
					}}
				>
					<Box
						sx={{
							display: "flex",
							justifyContent: "flex-end",
						}}
					>
						<IconButton aria-label="Close filters" onClick={onClose}>
							×
						</IconButton>
					</Box>

					{renderFields("mobile")}
				</Box>
			</Drawer>
		</>
	);
}
