import React, { useState } from "react";

import {
	Alert,
	Box,
	Button,
	Card,
	CircularProgress,
	InputAdornment,
	Stack,
	TextField,
	Typography,
} from "@mui/material";

import {
	Link,
	useLocation,
	useNavigate,
	useSearchParams,
} from "react-router-dom";

import useAuth from "../../hooks/useAuth.js";

import authService from "../../services/authService.js";

import { getApiError } from "../../services/api.js";

import { getLoginDestination } from "../../utils/authNavigation.js";

const CONFIG = {
	login: {
		title: "Welcome back",
		subtitle: "Sign in to your PrismTech account.",
		button: "Sign in",
		fields: ["email", "password"],
	},

	register: {
		title: "Create account",
		subtitle: "Start your PrismTech shopping experience.",
		button: "Create account",
		fields: ["name", "email", "password"],
	},

	forgot: {
		title: "Forgot password",
		subtitle: "Enter the email associated with your account.",
		button: "Send reset link",
		fields: ["email"],
	},

	reset: {
		title: "Reset password",
		subtitle: "Choose a new password for your account.",
		button: "Reset password",
		fields: ["password"],
	},
};

const FIELD_LABELS = {
	name: "Full name",
	email: "Email address",
	password: "Password",
};

export default function AuthForm({ mode }) {
	const config = CONFIG[mode];

	const { login, loading: authLoading } = useAuth();

	const location = useLocation();
	const navigate = useNavigate();

	const [params] = useSearchParams();

	const [values, setValues] = useState({
		name: "",
		email: "",
		password: "",
	});

	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [message, setMessage] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [completed, setCompleted] = useState(false);

	const resetToken = params.get("token");

	const missingToken = mode === "reset" && !resetToken;

	const disabled = busy || authLoading || missingToken || completed;

	async function submit(event) {
		event.preventDefault();

		if (disabled) return;

		setError("");
		setMessage("");
		setBusy(true);

		try {
			switch (mode) {
				case "login": {
					const user = await login({
						email: values.email.trim(),
						password: values.password,
					});

					navigate(getLoginDestination(user, location.state?.from), {
						replace: true,
					});

					break;
				}

				case "register": {
					const result = await authService.register({
						name: values.name.trim(),
						email: values.email.trim(),
						password: values.password,
					});

					setMessage(
						result?.message ||
							"Account created successfully. You can now sign in.",
					);

					setCompleted(true);
					break;
				}

				case "forgot": {
					const result = await authService.forgotPassword({
						email: values.email.trim(),
					});

					setMessage(
						result?.message ||
							"If the account exists, password reset instructions will be sent.",
					);

					setCompleted(true);
					break;
				}

				case "reset": {
					const result = await authService.resetPassword({
						token: resetToken,
						password: values.password,
					});

					setMessage(result?.message || "Password reset successfully.");

					setCompleted(true);
					break;
				}

				default:
					throw new Error("Unsupported authentication mode.");
			}

			setValues((previous) => ({
				...previous,
				password: "",
			}));
		} catch (requestError) {
			setError(getApiError(requestError));
		} finally {
			setBusy(false);
		}
	}

	if (!config) {
		return <Alert severity="error">Invalid authentication page.</Alert>;
	}

	return (
		<Card
			sx={{
				maxWidth: 460,
				mx: "auto",
				my: { xs: 2, md: 5 },
				p: { xs: 3, sm: 4 },
			}}
		>
			<Stack spacing={3}>
				<Box textAlign="center">
					<Typography variant="h5" color="primary.main" fontWeight={900} mb={2}>
						◈ PrismTech
					</Typography>

					<Typography component="h1" variant="h4" fontWeight={800}>
						{config.title}
					</Typography>

					<Typography color="text.secondary" mt={1}>
						{config.subtitle}
					</Typography>
				</Box>

				{missingToken && (
					<Alert severity="error">
						The password reset token is missing. Request a new password reset
						link.
					</Alert>
				)}

				{error && <Alert severity="error">{error}</Alert>}

				{message && <Alert severity="success">{message}</Alert>}

				<Stack component="form" onSubmit={submit} spacing={2}>
					{config.fields.map((field) => (
						<TextField
							key={field}
							label={FIELD_LABELS[field]}
							value={values[field]}
							required
							fullWidth
							disabled={disabled}
							type={
								field === "password"
									? showPassword
										? "text"
										: "password"
									: field === "email"
										? "email"
										: "text"
							}
							autoComplete={
								field === "password"
									? mode === "login"
										? "current-password"
										: "new-password"
									: field
							}
							onChange={(event) =>
								setValues((previous) => ({
									...previous,
									[field]: event.target.value,
								}))
							}
							slotProps={
								field === "password"
									? {
											input: {
												endAdornment: (
													<InputAdornment position="end">
														<Button
															type="button"
															size="small"
															onClick={() => setShowPassword((value) => !value)}
															aria-label={
																showPassword ? "Hide password" : "Show password"
															}
														>
															{showPassword ? "Hide" : "Show"}
														</Button>
													</InputAdornment>
												),
											},
										}
									: undefined
							}
						/>
					))}

					{mode === "login" && (
						<Button
							component={Link}
							to="/forgot"
							sx={{ alignSelf: "flex-end" }}
						>
							Forgot password?
						</Button>
					)}

					<Button
						type="submit"
						variant="contained"
						size="large"
						disabled={disabled}
						fullWidth
					>
						{busy || authLoading ? (
							<CircularProgress size={22} color="inherit" />
						) : (
							config.button
						)}
					</Button>
				</Stack>

				{mode === "login" ? (
					<Button component={Link} to="/register" state={location.state}>
						Create a new account
					</Button>
				) : (
					<Button component={Link} to="/login" state={location.state}>
						Back to sign in
					</Button>
				)}

				{missingToken && (
					<Button component={Link} to="/forgot">
						Request a new reset link
					</Button>
				)}
			</Stack>
		</Card>
	);
}
