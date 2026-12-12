import { ToggleButton, ToggleButtonGroup } from "@mui/material";

import {
	CHART_GRANULARITY,
	CHART_GRANULARITY_OPTIONS,
} from "../../../../constants/dashboardCharts";

export default function TrendGranularity({
	value = CHART_GRANULARITY.DAILY,
	onChange,
	disabled = false,
}) {
	const handleChange = (_, nextValue) => {
		if (
			nextValue !== null &&
			nextValue !== value &&
			typeof onChange === "function"
		) {
			onChange(nextValue);
		}
	};

	return (
		<ToggleButtonGroup
			value={value}
			exclusive
			onChange={handleChange}
			size="small"
			color="primary"
			disabled={disabled}
			aria-label="Chart reporting granularity"
		>
			{CHART_GRANULARITY_OPTIONS.map((option) => (
				<ToggleButton
					key={option.value}
					value={option.value}
					sx={{
						px: 2,
						textTransform: "none",
						fontWeight: 600,
					}}
				>
					{option.label}
				</ToggleButton>
			))}
		</ToggleButtonGroup>
	);
}
