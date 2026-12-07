import React, { useEffect, useState, useRef } from "react";

import {
	Box,
	Card,
	Stack,
	Button,
	Typography,
	TextField,
	Alert,
	Divider,
	Radio,
	RadioGroup,
	FormControlLabel,
	CircularProgress,
} from "@mui/material";

import { Link } from "react-router-dom";
import { useCart } from "./Cart.jsx";

const money = (value) => "$" + Number(value ?? 0).toFixed(2);

const errorMessage = (error) =>
	error.response?.data?.error || "Unable to process checkout";

const initialAddress = {
	recipientName: "",
	phone: "",
	addressLine: "",
	district: "",
	province: "Phnom Penh",
	country: "Cambodia",
};

export function CheckoutPage({ api, user }) {
	const { refresh: refreshCart } = useCart();

	const [addresses, setAddresses] = useState([]);
	const [methods, setMethods] = useState([]);
	const [summary, setSummary] = useState(null);

	const [addressId, setAddressId] = useState("");
	const [paymentCode, setPaymentCode] = useState("");

	const [form, setForm] = useState(initialAddress);

	const [showForm, setShowForm] = useState(false);

	const [loading, setLoading] = useState(true);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [order, setOrder] = useState(null);

	const pending = useRef(false);

	// Load checkout information
	useEffect(() => {
		let cancelled = false;

		if (!user) {
			setLoading(false);
			return;
		}

		setLoading(true);
		setError("");

		Promise.all([
			api.get("/addresses"),
			api.get("/checkout/payment-methods"),
			api.get("/checkout/summary"),
		])
			.then(([a, p, s]) => {
				if (cancelled) return;

				setAddresses(a.data);
				setMethods(p.data);
				setSummary(s.data);

				setAddressId(String(a.data[0]?.Id ?? ""));

				setPaymentCode(p.data[0]?.Code ?? "");

				setShowForm(a.data.length === 0);
			})
			.catch((error) => {
				if (!cancelled) {
					setError(errorMessage(error));
				}
			})
			.finally(() => {
				if (!cancelled) {
					setLoading(false);
				}
			});

		return () => {
			cancelled = true;
		};
	}, [api, user?.Id]);

	function updateForm(field, value) {
		setForm((previous) => ({
			...previous,
			[field]: value,
		}));
	}

	// Save new delivery address
	async function saveAddress(event) {
		event.preventDefault();

		if (pending.current) return;

		pending.current = true;

		setBusy(true);
		setError("");

		try {
			const response = await api.post("/addresses", form);

			setAddresses((previous) => [response.data, ...previous]);

			setAddressId(String(response.data.Id));

			setForm(initialAddress);
			setShowForm(false);
		} catch (error) {
			setError(errorMessage(error));
		} finally {
			pending.current = false;
			setBusy(false);
		}
	}

	// Confirm checkout
	async function placeOrder() {
		if (pending.current || !addressId || !paymentCode) {
			return;
		}

		if (!window.confirm("Confirm and place your order?")) {
			return;
		}

		pending.current = true;

		setBusy(true);
		setError("");

		try {
			const response = await api.post("/checkout", {
				addressId: Number(addressId),
				paymentCode,
			});

			setOrder(response.data);

			// Refresh cart after successful checkout
			await refreshCart();
		} catch (error) {
			setError(errorMessage(error));
		} finally {
			pending.current = false;
			setBusy(false);
		}
	}

	// User authentication
	if (!user) {
		return (
			<Card sx={{ p: 4, textAlign: "center" }}>
				<Typography variant="h5">Please sign in</Typography>

				<Button component={Link} to="/login" variant="contained" sx={{ mt: 2 }}>
					Sign in
				</Button>
			</Card>
		);
	}

	// Order confirmation
	if (order) {
		return (
			<Card
				sx={{
					p: 5,
					maxWidth: 700,
					mx: "auto",
					textAlign: "center",
				}}
			>
				<Typography variant="h2" color="success.main">
					✓
				</Typography>

				<Typography variant="h4" fontWeight={800}>
					Order placed successfully!
				</Typography>

				<Typography color="text.secondary" sx={{ my: 2 }}>
					Thank you for shopping with PrismTech.
				</Typography>

				<Divider sx={{ my: 3 }} />

				<Stack spacing={2}>
					<Typography>Order number</Typography>

					<Typography fontWeight={700} sx={{ overflowWrap: "anywhere" }}>
						{order.orderNumber}
					</Typography>

					<Typography>Order status: {order.status}</Typography>

					<Typography>Payment: {order.paymentStatus}</Typography>

					<Typography variant="h4" fontWeight={800}>
						{money(order.totalAmount)}
					</Typography>

					{order.paymentMethod === "SIMULATED" && (
						<Alert severity="info">
							Simulated payment only. No real money was charged.
						</Alert>
					)}

					<Button
						component={Link}
						to={`/orders/${order.orderId}`}
						variant="contained"
					>
						View order details
					</Button>

					<Button component={Link} to="/orders" variant="outlined">
						My orders
					</Button>

					<Button component={Link} to="/">
						Continue shopping
					</Button>
				</Stack>
			</Card>
		);
	}

	if (loading) {
		return <CircularProgress />;
	}

	if (!summary) {
		return (
			<Stack spacing={2}>
				<Alert severity="error">{error || "Checkout unavailable"}</Alert>

				<Button component={Link} to="/cart">
					Return to shopping cart
				</Button>
			</Stack>
		);
	}

	return (
		<>
			<Typography variant="h4" fontWeight={800} mb={3}>
				Checkout
			</Typography>

			{error && (
				<Alert severity="error" sx={{ mb: 2 }}>
					{error}
				</Alert>
			)}

			<Box
				sx={{
					display: "grid",
					gridTemplateColumns: {
						xs: "1fr",
						md: "2fr 1fr",
					},
					gap: 3,
					alignItems: "start",
				}}
			>
				<Stack spacing={3}>
					{/* Delivery address */}
					<Card sx={{ p: 3 }}>
						<Typography variant="h5" fontWeight={700}>
							1. Delivery address
						</Typography>

						<RadioGroup
							value={addressId}
							onChange={(event) => setAddressId(event.target.value)}
						>
							{addresses.map((address) => (
								<FormControlLabel
									key={address.Id}
									value={String(address.Id)}
									disabled={busy}
									control={<Radio />}
									label={
										<Box sx={{ py: 1 }}>
											<Typography fontWeight={700}>
												{address.RecipientName}
											</Typography>

											<Typography>{address.Phone}</Typography>

											<Typography color="text.secondary">
												{[
													address.AddressLine,
													address.District,
													address.Province,
													address.Country,
												]
													.filter(Boolean)
													.join(", ")}
											</Typography>
										</Box>
									}
								/>
							))}
						</RadioGroup>

						<Button
							disabled={busy}
							onClick={() => setShowForm((value) => !value)}
							sx={{ mt: 2 }}
						>
							{showForm ? "Cancel" : "+ Add new address"}
						</Button>

						{showForm && (
							<Box component="form" onSubmit={saveAddress} sx={{ mt: 2 }}>
								<Stack spacing={2}>
									<TextField
										label="Recipient name"
										required
										fullWidth
										value={form.recipientName}
										onChange={(event) =>
											updateForm("recipientName", event.target.value)
										}
									/>

									<TextField
										label="Phone number"
										required
										fullWidth
										value={form.phone}
										onChange={(event) =>
											updateForm("phone", event.target.value)
										}
									/>

									<TextField
										label="Delivery address"
										required
										fullWidth
										multiline
										rows={3}
										value={form.addressLine}
										onChange={(event) =>
											updateForm("addressLine", event.target.value)
										}
									/>

									<TextField
										label="District"
										fullWidth
										value={form.district}
										onChange={(event) =>
											updateForm("district", event.target.value)
										}
									/>

									<TextField
										label="Province / City"
										required
										fullWidth
										value={form.province}
										onChange={(event) =>
											updateForm("province", event.target.value)
										}
									/>

									<TextField
										label="Country"
										required
										fullWidth
										value={form.country}
										onChange={(event) =>
											updateForm("country", event.target.value)
										}
									/>

									<Button type="submit" variant="contained" disabled={busy}>
										Save delivery address
									</Button>
								</Stack>
							</Box>
						)}
					</Card>

					{/* Payment method */}
					<Card sx={{ p: 3 }}>
						<Typography variant="h5" fontWeight={700}>
							2. Payment method
						</Typography>

						<RadioGroup
							value={paymentCode}
							onChange={(event) => setPaymentCode(event.target.value)}
						>
							{methods.map((method) => (
								<FormControlLabel
									key={method.Id}
									value={method.Code}
									disabled={busy}
									control={<Radio />}
									label={method.Name}
								/>
							))}
						</RadioGroup>

						{paymentCode === "COD" && (
							<Alert severity="info">Pay when your order is delivered.</Alert>
						)}

						{paymentCode === "SIMULATED" && (
							<Alert severity="warning">
								This payment method is for development testing only. No real
								money will be charged.
							</Alert>
						)}
					</Card>

					{/* Order items */}
					<Card sx={{ p: 3 }}>
						<Typography variant="h5" fontWeight={700} mb={2}>
							3. Review products
						</Typography>

						<Stack spacing={2}>
							{summary.items.map((item) => (
								<Box key={item.Id}>
									<Stack direction="row" spacing={2} alignItems="center">
										<Box
											sx={{
												width: 75,
												height: 75,
												bgcolor: "#e8e5ff",
												borderRadius: 2,
												display: "grid",
												placeItems: "center",
											}}
										>
											{item.ImageUrl ? (
												<img
													src={item.ImageUrl}
													alt={item.Name}
													style={{
														maxWidth: "100%",
														maxHeight: 75,
														objectFit: "contain",
													}}
												/>
											) : (
												<Typography variant="h4">◈</Typography>
											)}
										</Box>

										<Box flex={1}>
											<Typography fontWeight={700}>{item.Name}</Typography>

											<Typography color="text.secondary">
												{money(item.Price)}
												{" × "}
												{item.Quantity}
											</Typography>
										</Box>

										<Typography fontWeight={700}>
											{money(item.LineTotal)}
										</Typography>
									</Stack>

									<Divider sx={{ mt: 2 }} />
								</Box>
							))}
						</Stack>
					</Card>
				</Stack>

				{/* Order summary */}
				<Card sx={{ p: 3 }}>
					<Typography variant="h5" fontWeight={700}>
						Order summary
					</Typography>

					<Stack spacing={2} mt={3}>
						<Stack direction="row" justifyContent="space-between">
							<Typography>Subtotal</Typography>

							<Typography>{money(summary.subtotal)}</Typography>
						</Stack>

						<Stack direction="row" justifyContent="space-between">
							<Typography>Shipping fee</Typography>

							<Typography>{money(summary.shippingFee)}</Typography>
						</Stack>

						<Divider />

						<Stack direction="row" justifyContent="space-between">
							<Typography fontWeight={800}>Total</Typography>

							<Typography variant="h5" fontWeight={800}>
								{money(summary.totalAmount)}
							</Typography>
						</Stack>

						<Button
							variant="contained"
							size="large"
							fullWidth
							disabled={
								busy || !addressId || !paymentCode || !summary.items.length
							}
							onClick={placeOrder}
						>
							{busy ? "Processing..." : "Place order"}
						</Button>

						<Typography variant="caption" color="text.secondary">
							Prices and stock are checked again when your order is submitted.
						</Typography>

						<Button component={Link} to="/cart" disabled={busy}>
							Back to shopping cart
						</Button>
					</Stack>
				</Card>
			</Box>
		</>
	);
}
