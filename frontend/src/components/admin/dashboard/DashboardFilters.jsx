import {
	Alert,
	Box,
	Button,
	Card,
	CardContent,
	FormControlLabel,
	MenuItem,
	Stack,
	Switch,
	TextField,
	Typography,
} from "@mui/material";

import {
	DASHBOARD_PRESET_OPTIONS,
	DASHBOARD_REFRESH_OPTIONS,
	DASHBOARD_GRANULARITY,
} from "../../../constants/dashboard.js";

export default function DashboardFilters({ filterState, dashboard }) {
	const {
		draft,
		errors,
		isValid,
		isDirty,
		selectPreset,
		setStartDate,
		setEndDate,
		setGranularity,
		applyFilters,
		resetFilters,
	} = filterState;

	const {
		autoRefresh,
		setAutoRefresh,
		refreshInterval,
		setRefreshInterval,
		refresh,
		loading,
		refreshing,
	} = dashboard;

	const busy = loading || refreshing;

	return (
		<Card>
			<CardContent>
				<Stack spacing={3}>
					<Box>
						<Typography variant="h6" fontWeight={700}>
							Dashboard Filters
						</Typography>

						<Typography variant="body2" color="text.secondary">
							Select the reporting period and aggregation frequency.
						</Typography>
					</Box>

					<Box
						sx={{
							display: "grid",
							gridTemplateColumns: {
								xs: "1fr",
								sm: "repeat(2, 1fr)",
								lg: "repeat(4, 1fr)",
							},
							gap: 2,
						}}
					>
						<TextField
							select
							fullWidth
							label="Date range"
							value={draft.preset}
							onChange={(event) => selectPreset(event.target.value)}
						>
							{DASHBOARD_PRESET_OPTIONS.map((option) => (
								<MenuItem key={option.value} value={option.value}>
									{option.label}
								</MenuItem>
							))}
						</TextField>

						<TextField
							fullWidth
							type="date"
							label="Start date"
							value={draft.startDate}
							error={Boolean(errors.startDate)}
							helperText={errors.startDate}
							slotProps={{
								inputLabel: {
									shrink: true,
								},
							}}
							onChange={(event) => setStartDate(event.target.value)}
						/>

						<TextField
							fullWidth
							type="date"
							label="End date"
							value={draft.endDate}
							error={Boolean(errors.endDate)}
							helperText={errors.endDate}
							slotProps={{
								inputLabel: {
									shrink: true,
								},
							}}
							onChange={(event) => setEndDate(event.target.value)}
						/>

						<TextField
							select
							fullWidth
							label="Granularity"
							value={draft.granularity}
							error={Boolean(errors.granularity)}
							helperText={errors.granularity}
							onChange={(event) => setGranularity(event.target.value)}
						>
							<MenuItem value={DASHBOARD_GRANULARITY.DAY}>Daily</MenuItem>

							<MenuItem value={DASHBOARD_GRANULARITY.MONTH}>Monthly</MenuItem>
						</TextField>
					</Box>

					{isDirty && (
						<Alert severity="info">
							You have unapplied filter changes. Click Apply Filters to update
							the dashboard.
						</Alert>
					)}

					<Stack
						direction={{
							xs: "column",
							lg: "row",
						}}
						spacing={2}
						justifyContent="space-between"
					>
						<Stack
							direction={{
								xs: "column",
								sm: "row",
							}}
							spacing={1}
						>
							<Button
								variant="contained"
								disabled={!isValid || !isDirty}
								onClick={applyFilters}
							>
								Apply Filters
							</Button>

							<Button variant="outlined" onClick={resetFilters}>
								Reset
							</Button>

							<Button variant="outlined" disabled={busy} onClick={refresh}>
								Refresh
							</Button>
						</Stack>

						<Stack
							direction={{
								xs: "column",
								sm: "row",
							}}
							spacing={2}
							alignItems={{
								xs: "stretch",
								sm: "center",
							}}
						>
							<FormControlLabel
								label="Auto refresh"
								control={
									<Switch
										checked={autoRefresh}
										onChange={(event) => setAutoRefresh(event.target.checked)}
									/>
								}
							/>

							<TextField
								select
								size="small"
								label="Refresh interval"
								value={refreshInterval}
								disabled={!autoRefresh}
								onChange={(event) => setRefreshInterval(event.target.value)}
								sx={{ minWidth: 170 }}
							>
								{DASHBOARD_REFRESH_OPTIONS.map((option) => (
									<MenuItem key={option.value} value={option.value}>
										{option.label}
									</MenuItem>
								))}
							</TextField>
						</Stack>
					</Stack>
				</Stack>
			</CardContent>
		</Card>
	);
}
