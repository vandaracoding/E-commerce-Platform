import React from "react";

import { Box, ButtonBase, Card, Typography } from "@mui/material";

function getCategoryIcon(name = "") {
	const value = name.toLowerCase();

	if (/laptop|notebook/.test(value)) return "💻";
	if (/phone|mobile/.test(value)) return "📱";
	if (/audio|headphone|speaker/.test(value)) return "🎧";
	if (/keyboard|mouse/.test(value)) return "⌨";
	if (/monitor|display/.test(value)) return "🖥";
	if (/camera/.test(value)) return "📷";
	if (/watch|wearable/.test(value)) return "⌚";
	if (/gaming|game/.test(value)) return "🎮";
	if (/accessor/.test(value)) return "🔌";

	return "◈";
}

export default function CategoryBrowser({
	categories = [],
	selectedCategory,
	onSelect,
}) {
	if (!categories.length) return null;

	return (
		<Box component="section">
			<Typography component="h2" variant="h5" fontWeight={800} mb={2}>
				Shop by category
			</Typography>

			<Box
				sx={{
					display: "grid",
					gridTemplateColumns: {
						xs: "repeat(2, minmax(0, 1fr))",
						sm: "repeat(3, minmax(0, 1fr))",
						md: "repeat(4, minmax(0, 1fr))",
						lg: "repeat(6, minmax(0, 1fr))",
					},
					gap: 2,
				}}
			>
				{categories.map((category) => {
					const selected = String(selectedCategory) === String(category.Id);

					return (
						<Card
							key={category.Id}
							sx={{
								border: "1px solid",
								borderColor: selected ? "primary.main" : "divider",
								bgcolor: selected ? "#f0edff" : "background.paper",
								transition: "transform .2s",
								"&:hover": {
									transform: "translateY(-3px)",
									borderColor: "primary.main",
								},
							}}
						>
							<ButtonBase
								onClick={() => onSelect(selected ? "" : category.Id)}
								aria-pressed={selected}
								sx={{
									width: "100%",
									height: "100%",
									minHeight: 120,
									p: 2,
									display: "flex",
									flexDirection: "column",
									gap: 1,
								}}
							>
								<Typography aria-hidden="true" sx={{ fontSize: 36 }}>
									{getCategoryIcon(category.Name)}
								</Typography>

								<Typography
									variant="body2"
									fontWeight={700}
									textAlign="center"
									sx={{
										overflowWrap: "anywhere",
									}}
								>
									{category.Name}
								</Typography>
							</ButtonBase>
						</Card>
					);
				})}
			</Box>
		</Box>
	);
}
