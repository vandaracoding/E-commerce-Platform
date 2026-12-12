import { useCallback, useEffect, useRef, useState } from "react";

import axios from "axios";

import useAuth from "./useAuth.js";

import adminDashboardService from "../services/adminDashboardService.js";

import { getApiError } from "../services/api.js";

import { ROLES } from "../constants/roles.js";

import {
	DASHBOARD_DEFAULTS,
	DASHBOARD_REFRESH_OPTIONS,
} from "../constants/dashboard.js";

function createInitialState() {
	return {
		data: null,
		error: "",
		loading: false,
		refreshing: false,
		lastUpdated: null,
	};
}

export default function useAdminDashboard(filters) {
	const { user } = useAuth();

	const isAdmin = user?.Role === ROLES.ADMIN;

	const userId = user?.Id ?? null;

	const { startDate, endDate, granularity } = filters;

	const requestKey = JSON.stringify([userId, startDate, endDate, granularity]);

	const [state, setState] = useState(createInitialState);

	const [autoRefresh, setAutoRefresh] = useState(
		DASHBOARD_DEFAULTS.AUTO_REFRESH,
	);

	const [refreshInterval, setRefreshInterval] = useState(
		DASHBOARD_DEFAULTS.REFRESH_INTERVAL,
	);

	const controllerRef = useRef(null);
	const requestIdRef = useRef(0);
	const busyRef = useRef(false);
	const snapshotKeyRef = useRef(null);
	const mountedRef = useRef(false);

	const cancelRequest = useCallback(() => {
		requestIdRef.current += 1;

		controllerRef.current?.abort();

		controllerRef.current = null;
		busyRef.current = false;
	}, []);

	const loadDashboard = useCallback(
		async ({ background = false } = {}) => {
			if (!isAdmin || !mountedRef.current) {
				return;
			}

			// Prevent overlapping background refreshes.
			if (background && busyRef.current) {
				return;
			}

			// Cancel an older request before starting a new one.
			cancelRequest();

			const controller = new AbortController();

			controllerRef.current = controller;

			const requestId = ++requestIdRef.current;

			busyRef.current = true;

			const hasMatchingSnapshot = snapshotKeyRef.current === requestKey;

			setState((previous) => ({
				...previous,
				data: hasMatchingSnapshot ? previous.data : null,
				lastUpdated: hasMatchingSnapshot ? previous.lastUpdated : null,
				loading: !hasMatchingSnapshot,
				refreshing: hasMatchingSnapshot,
				error: "",
			}));

			const isCurrentRequest = () =>
				mountedRef.current &&
				requestIdRef.current === requestId &&
				!controller.signal.aborted;

			try {
				const result = await adminDashboardService.getDashboard(
					{
						startDate,
						endDate,
						granularity,
					},
					{
						signal: controller.signal,
					},
				);

				if (!isCurrentRequest()) {
					return;
				}

				snapshotKeyRef.current = requestKey;

				setState({
					data: result,
					error: "",
					loading: false,
					refreshing: false,
					lastUpdated: new Date(),
				});
			} catch (error) {
				if (!isCurrentRequest()) {
					return;
				}

				if (axios.isCancel(error) || error?.code === "ERR_CANCELED") {
					setState((previous) => ({
						...previous,
						loading: false,
						refreshing: false,
					}));

					return;
				}

				// Cancel remaining concurrent requests.
				controller.abort();

				const status = error?.response?.status;

				const authorizationError = status === 401 || status === 403;

				if (authorizationError) {
					snapshotKeyRef.current = null;
				}

				setState((previous) => ({
					...previous,
					data: authorizationError ? null : previous.data,
					lastUpdated: authorizationError ? null : previous.lastUpdated,
					loading: false,
					refreshing: false,
					error: getApiError(error),
				}));
			} finally {
				if (requestIdRef.current === requestId) {
					busyRef.current = false;
					controllerRef.current = null;
				}
			}
		},
		[isAdmin, requestKey, startDate, endDate, granularity, cancelRequest],
	);

	// Initial load and filter-change handling.
	useEffect(() => {
		mountedRef.current = true;

		if (!isAdmin) {
			cancelRequest();

			snapshotKeyRef.current = null;

			setState(createInitialState());
		} else {
			void loadDashboard();
		}

		return () => {
			mountedRef.current = false;
			cancelRequest();
		};
	}, [isAdmin, loadDashboard, cancelRequest]);

	// Automatic background refresh.
	useEffect(() => {
		if (!isAdmin || !autoRefresh) {
			return;
		}

		const timer = setInterval(() => {
			if (document.visibilityState === "visible" && !busyRef.current) {
				void loadDashboard({
					background: true,
				});
			}
		}, refreshInterval);

		return () => clearInterval(timer);
	}, [isAdmin, autoRefresh, refreshInterval, loadDashboard]);

	const refresh = useCallback(() => {
		return loadDashboard();
	}, [loadDashboard]);

	const changeRefreshInterval = useCallback((value) => {
		const interval = Number(value);

		const allowed = DASHBOARD_REFRESH_OPTIONS.some(
			(option) => option.value === interval,
		);

		if (allowed) {
			setRefreshInterval(interval);
		}
	}, []);

	// Never expose a snapshot belonging to another user
	// or a previously selected date range.
	const snapshotMatches = snapshotKeyRef.current === requestKey;

	const visibleData = isAdmin && snapshotMatches ? state.data : null;

	return {
		data: visibleData,
		error: isAdmin ? state.error : "",
		loading: isAdmin && state.loading,
		refreshing: isAdmin && state.refreshing,
		lastUpdated: isAdmin && snapshotMatches ? state.lastUpdated : null,
		autoRefresh,
		setAutoRefresh,
		refreshInterval,
		setRefreshInterval: changeRefreshInterval,
		refresh,
		retry: refresh,
		isAdmin,
	};
}
