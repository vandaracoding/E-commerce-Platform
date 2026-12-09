import {
	createContext,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";

import authService from "../services/authService.js";

import {
	setAccessToken,
	invalidateSession,
	setRefreshHandler,
} from "../services/api.js";

export const AuthContext = createContext(null);

const REFRESH_INTERVAL = 12 * 60 * 1000;

function validateSession(data) {
	if (!data?.accessToken || !data?.refreshToken || !data?.user?.Id) {
		throw new Error("Invalid authentication response.");
	}

	return data;
}

export function AuthProvider({ children }) {
	const [user, setUser] = useState(null);
	const [loading, setLoading] = useState(false);
	const [notice, setNotice] = useState("");

	// Tokens remain in memory.
	const sessionRef = useRef(null);

	// Shared promise prevents concurrent token refresh.
	const refreshPromiseRef = useRef(null);

	// Prevent overlapping login/logout operations.
	const busyRef = useRef(false);

	// Prevent stale asynchronous operations from
	// restoring an invalidated session.
	const generationRef = useRef(0);

	const applySession = useCallback((data) => {
		const session = validateSession(data);

		sessionRef.current = session;

		setAccessToken(session.accessToken);

		setUser(session.user);

		return session.user;
	}, []);

	const clearSession = useCallback(() => {
		generationRef.current += 1;

		sessionRef.current = null;
		refreshPromiseRef.current = null;

		invalidateSession();

		setUser(null);
	}, []);

	// Sign in
	const login = useCallback(
		async (credentials) => {
			if (busyRef.current) {
				throw new Error("Another authentication operation is running.");
			}

			busyRef.current = true;

			setLoading(true);
			setNotice("");

			try {
				// Revoke the previous session before
				// switching authenticated accounts.
				if (sessionRef.current) {
					const pendingRefresh = refreshPromiseRef.current;

					if (pendingRefresh) {
						try {
							await pendingRefresh;
						} catch {
							// Refresh failure clears the session.
						}
					}

					const previousToken = sessionRef.current?.refreshToken;

					try {
						if (previousToken) {
							await authService.logout(previousToken);
						}
					} catch {
						setNotice("Previous server session could not be revoked.");
					}
				}

				clearSession();

				const data = await authService.login(credentials);

				return applySession(data);
			} finally {
				busyRef.current = false;
				setLoading(false);
			}
		},
		[applySession, clearSession],
	);

	// Refresh the current session
	const refreshSession = useCallback(() => {
		if (refreshPromiseRef.current) {
			return refreshPromiseRef.current;
		}

		if (busyRef.current) {
			return Promise.reject(new Error("Authentication operation in progress."));
		}

		const refreshToken = sessionRef.current?.refreshToken;

		if (!refreshToken) {
			return Promise.reject(new Error("No active session."));
		}

		const generation = generationRef.current;

		const task = (async () => {
			try {
				const data = await authService.refresh(refreshToken);

				if (generation !== generationRef.current) {
					throw new Error("Session changed.");
				}

				applySession(data);

				return data.accessToken;
			} catch (error) {
				if (generation === generationRef.current) {
					clearSession();

					setNotice("Session expired. Please sign in again.");
				}

				throw error;
			}
		})();

		refreshPromiseRef.current = task;

		const release = () => {
			if (refreshPromiseRef.current === task) {
				refreshPromiseRef.current = null;
			}
		};

		task.then(release, release);

		return task;
	}, [applySession, clearSession]);

	// Sign out
	const logout = useCallback(async () => {
		if (busyRef.current) return;

		busyRef.current = true;

		setLoading(true);
		setNotice("");

		try {
			// Wait for an existing refresh so that logout
			// revokes the newest rotating refresh token.
			const pendingRefresh = refreshPromiseRef.current;

			if (pendingRefresh) {
				try {
					await pendingRefresh;
				} catch {
					// Refresh failure clears the session.
				}
			}

			const refreshToken = sessionRef.current?.refreshToken;

			if (refreshToken) {
				await authService.logout(refreshToken);
			}
		} catch {
			setNotice("Server logout failed; local session cleared.");
		} finally {
			clearSession();

			busyRef.current = false;
			setLoading(false);
		}
	}, [clearSession]);

	// Connect the Axios interceptor to AuthContext.
	useEffect(() => {
		setRefreshHandler(refreshSession);

		return () => {
			setRefreshHandler(null);
		};
	}, [refreshSession]);

	// Proactively refresh the session every 12 minutes.
	useEffect(() => {
		if (!user?.Id) return;

		const timer = setInterval(() => {
			if (!busyRef.current) {
				refreshSession().catch(() => {
					// Session errors are handled centrally.
				});
			}
		}, REFRESH_INTERVAL);

		return () => clearInterval(timer);
	}, [user?.Id, refreshSession]);

	// Role-based UI checks
	const hasRole = useCallback(
		(...roles) => {
			return Boolean(user && roles.includes(user.Role));
		},
		[user],
	);

	const value = useMemo(
		() => ({
			user,

			role: user?.Role ?? null,

			loading,

			notice,

			isAuthenticated: Boolean(user),

			isAdmin: user?.Role === "Administrator",

			isSeller: user?.Role === "Seller",

			isCustomer: user?.Role === "Customer",

			login,

			logout,

			hasRole,

			clearNotice: () => setNotice(""),
		}),
		[user, loading, notice, login, logout, hasRole],
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
