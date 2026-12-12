import { useCallback, useMemo, useState } from "react";

import {
	DASHBOARD_DEFAULTS,
	DASHBOARD_PRESETS,
} from "../constants/dashboard.js";

import {
	getPresetRange,
	validateDashboardFilters,
} from "../utils/dashboardDate.js";

function createDefaultFilters() {
	return {
		preset: DASHBOARD_DEFAULTS.PRESET,
		...getPresetRange(DASHBOARD_DEFAULTS.PRESET),
		granularity: DASHBOARD_DEFAULTS.GRANULARITY,
	};
}

export default function useDashboardFilters() {
	const [filters, setFilters] = useState(createDefaultFilters);

	const [draft, setDraft] = useState(() => ({ ...filters }));

	const validation = useMemo(() => validateDashboardFilters(draft), [draft]);

	const isDirty = useMemo(() => {
		return Object.keys(filters).some((key) => filters[key] !== draft[key]);
	}, [filters, draft]);

	const selectPreset = useCallback((preset) => {
		setDraft((previous) => {
			if (preset === DASHBOARD_PRESETS.CUSTOM) {
				return {
					...previous,
					preset,
				};
			}

			return {
				...previous,
				preset,
				...getPresetRange(preset),
			};
		});
	}, []);

	const setStartDate = useCallback((startDate) => {
		setDraft((previous) => ({
			...previous,
			preset: DASHBOARD_PRESETS.CUSTOM,
			startDate,
		}));
	}, []);

	const setEndDate = useCallback((endDate) => {
		setDraft((previous) => ({
			...previous,
			preset: DASHBOARD_PRESETS.CUSTOM,
			endDate,
		}));
	}, []);

	const setGranularity = useCallback((granularity) => {
		setDraft((previous) => ({
			...previous,
			granularity,
		}));
	}, []);

	const applyFilters = useCallback(() => {
		const result = validateDashboardFilters(draft);

		if (!result.valid) {
			return false;
		}

		setFilters({ ...draft });

		return true;
	}, [draft]);

	const resetFilters = useCallback(() => {
		const defaults = createDefaultFilters();

		setDraft(defaults);
		setFilters(defaults);
	}, []);

	const discardChanges = useCallback(() => {
		setDraft({ ...filters });
	}, [filters]);

	return {
		filters,
		draft,
		errors: validation.errors,
		isValid: validation.valid,
		isDirty,
		selectPreset,
		setStartDate,
		setEndDate,
		setGranularity,
		applyFilters,
		resetFilters,
		discardChanges,
	};
}
