import React, { useState, useEffect, useRef } from "react";

import {
	Box,
	Card,
	Stack,
	Button,
	Typography,
	TextField,
	MenuItem,
	Chip,
	Alert,
	Divider,
	CircularProgress,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableRow,
	TableContainer,
	Pagination,
} from "@mui/material";

import { Link, useParams } from "react-router-dom";

const money = (value) => "$" + Number(value ?? 0).toFixed(2);

const formatDate = (value) =>
	value ? new Date(value).toLocaleString("en-GB") : "-";

const errorMessage = (error) =>
	error.response?.data?.error || "Unable to process request";

const isAdmin = (user) => user?.Role === "Administrator";

const statuses = [
	"Pending",
	"Confirmed",
	"Processing",
	"Shipped",
	"Delivered",
	"Cancelled",
];

const transitions = {
	Pending: ["Confirmed", "Cancelled"],
	Confirmed: ["Processing", "Cancelled"],
	Processing: ["Shipped", "Cancelled"],
	Shipped: ["Delivered"],
	Delivered: [],
	Cancelled: [],
};

// ==========================================
// Status badge
// ==========================================

function StatusChip({ status }) {
	const colors = {
		Pending: "warning",
		Confirmed: "info",
		Processing: "secondary",
		Shipped: "primary",
		Delivered: "success",
		Cancelled: "error",
		Paid: "success",
		Refunded: "info",
	};

	return (
		<Chip
			label={status || "Unknown"}
			color={colors[status] || "default"}
			size="small"
		/>
	);
}

// ==========================================
// Shared order list
// ==========================================

function OrderList({ api, user, admin = false }) {
	const [data, setData] = useState({
		items: [],
		totalPages: 0,
	});

	const [status, setStatus] = useState("");
	const [search, setSearch] = useState("");
	const [query, setQuery] = useState("");
	const [page, setPage] = useState(1);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	useEffect(() => {
		let cancelled = false;

		if (!user || (admin && !isAdmin(user))) {
			return;
		}

		setLoading(true);
		setError("");

		api
			.get(admin ? "/orders/admin/all" : "/orders", {
				params: {
					page,
					limit: 10,
					status: status || undefined,
					search: query || undefined,
				},
			})
			.then((response) => {
				if (!cancelled) {
					setData(response.data);
				}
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
	}, [api, user?.Id, user?.Role, admin, page, status, query]);

	if (!user) {
		return <Alert severity="warning">Please sign in to view orders.</Alert>;
	}

	if (admin && !isAdmin(user)) {
		return <Alert severity="error">Administrator access required.</Alert>;
	}

	let content;

	if (loading) {
		content = <CircularProgress />;
	} else if (!data.items.length) {
		content = (
			<Card sx={{ p: 4 }}>
				<Typography>No orders found.</Typography>
			</Card>
		);
	} else {
		content = (
			<TableContainer component={Card}>
				<Table>
					<TableHead>
						<TableRow>
							<TableCell>Order number</TableCell>

							{admin && <TableCell>Customer</TableCell>}

							<TableCell>Date</TableCell>
							<TableCell>Status</TableCell>
							<TableCell>Payment</TableCell>
							<TableCell>Total</TableCell>
							<TableCell>Action</TableCell>
						</TableRow>
					</TableHead>

					<TableBody>
						{data.items.map((order) => (
							<TableRow key={order.Id}>
								<TableCell>{order.OrderNumber}</TableCell>

								{admin && <TableCell>{order.CustomerName}</TableCell>}

								<TableCell>{formatDate(order.CreatedAt)}</TableCell>

								<TableCell>
									<StatusChip status={order.Status} />
								</TableCell>

								<TableCell>
									<StatusChip status={order.PaymentStatus} />
								</TableCell>

								<TableCell>{money(order.TotalAmount)}</TableCell>

								<TableCell>
									<Button
										component={Link}
										to={`/orders/${order.Id}`}
										variant="outlined"
										size="small"
									>
										View
									</Button>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</TableContainer>
		);
	}

	return (
		<Stack spacing={3}>
			<Typography variant="h4" fontWeight={800}>
				{admin ? "Order management" : "My orders"}
			</Typography>

			<Stack
				direction={{
					xs: "column",
					sm: "row",
				}}
				spacing={2}
			>
				<TextField
					select
					label="Order status"
					value={status}
					onChange={(event) => {
						setStatus(event.target.value);
						setPage(1);
					}}
					sx={{ minWidth: 180 }}
				>
					<MenuItem value="">All statuses</MenuItem>

					{statuses.map((item) => (
						<MenuItem key={item} value={item}>
							{item}
						</MenuItem>
					))}
				</TextField>

				{admin && (
					<>
						<TextField
							label="Order or customer"
							value={search}
							onChange={(event) => setSearch(event.target.value)}
							fullWidth
						/>

						<Button
							variant="contained"
							onClick={() => {
								setQuery(search);
								setPage(1);
							}}
						>
							Search
						</Button>
					</>
				)}
			</Stack>

			{error && <Alert severity="error">{error}</Alert>}

			{content}

			{!loading && data.totalPages > 1 && (
				<Pagination
					count={data.totalPages}
					page={page}
					onChange={(_, value) => setPage(value)}
					color="primary"
				/>
			)}
		</Stack>
	);
}

// ==========================================
// Customer order history
// ==========================================

export function OrdersPage({ api, user }) {
	return <OrderList api={api} user={user} />;
}

// ==========================================
// Admin order dashboard
// ==========================================

export function AdminOrdersPage({ api, user }) {
	const [summary, setSummary] = useState(null);
	const [error, setError] = useState("");

	useEffect(() => {
		let cancelled = false;

		if (!isAdmin(user)) return;

		api
			.get("/orders/admin/dashboard")
			.then((response) => {
				if (!cancelled) {
					setSummary(response.data);
				}
			})
			.catch((error) => {
				if (!cancelled) {
					setError(errorMessage(error));
				}
			});

		return () => {
			cancelled = true;
		};
	}, [api, user?.Id, user?.Role]);

	if (!isAdmin(user)) {
		return <Alert severity="error">Administrator access required.</Alert>;
	}

	const cards = summary
		? [
				{
					title: "Total orders",
					value: summary.TotalOrders,
				},
				{
					title: "Pending orders",
					value: summary.PendingOrders,
				},
				{
					title: "Processing",
					value: summary.ProcessingOrders,
				},
				{
					title: "Shipped",
					value: summary.ShippedOrders,
				},
				{
					title: "Delivered",
					value: summary.DeliveredOrders,
				},
				{
					title: "Cancelled",
					value: summary.CancelledOrders,
				},
				{
					title: "Delivered order value",
					value: money(summary.DeliveredOrderValue),
				},
				{
					title: "Collected COD",
					value: money(summary.CollectedCODAmount),
				},
			]
		: [];

	return (
		<Stack spacing={3}>
			{error && <Alert severity="error">{error}</Alert>}

			<Box
				sx={{
					display: "grid",
					gridTemplateColumns: {
						xs: "repeat(2, 1fr)",
						md: "repeat(4, 1fr)",
					},
					gap: 2,
				}}
			>
				{cards.map((card) => (
					<Card key={card.title} sx={{ p: 3 }}>
						<Typography color="text.secondary">{card.title}</Typography>

						<Typography variant="h4" fontWeight={800} color="primary">
							{card.value}
						</Typography>
					</Card>
				))}
			</Box>

			<OrderList api={api} user={user} admin />
		</Stack>
	);
}

// ==========================================
// Order details and tracking
// ==========================================

export function OrderDetailPage({ api, user }) {
	const { id } = useParams();

	const [data, setData] = useState(null);
	const [loading, setLoading] = useState(true);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [notice, setNotice] = useState("");
	const [nextStatus, setNextStatus] = useState("");
	const [note, setNote] = useState("");

	const pending = useRef(false);
	const generation = useRef(0);

	const admin = isAdmin(user);

	useEffect(() => {
		const current = ++generation.current;

		setData(null);
		setError("");
		setNotice("");
		setNextStatus("");
		setNote("");
		setBusy(false);
		pending.current = false;

		if (!user) {
			setLoading(false);
			return;
		}

		setLoading(true);

		api
			.get(`/orders/${id}`)
			.then((response) => {
				if (current === generation.current) {
					setData(response.data);
				}
			})
			.catch((error) => {
				if (current === generation.current) {
					setError(errorMessage(error));
				}
			})
			.finally(() => {
				if (current === generation.current) {
					setLoading(false);
				}
			});

		return () => {
			generation.current++;
		};
	}, [api, id, user?.Id, user?.Role]);

	async function action(request, message) {
		if (pending.current) return;

		const current = generation.current;

		pending.current = true;
		setBusy(true);
		setError("");
		setNotice("");

		try {
			const response = await request();

			if (current !== generation.current) {
				return;
			}

			setData(response.data);
			setNotice(message);
			setNextStatus("");
			setNote("");
		} catch (error) {
			if (current === generation.current) {
				setError(errorMessage(error));
			}
		} finally {
			if (current === generation.current) {
				pending.current = false;
				setBusy(false);
			}
		}
	}

	function cancelOrder() {
		if (!window.confirm("Cancel this order?")) {
			return;
		}

		void action(
			() =>
				api.post(`/orders/${id}/cancel`, {
					note: note || "Customer cancellation",
				}),
			"Order cancelled successfully",
		);
	}

	function updateStatus() {
		if (!nextStatus) return;

		if (!window.confirm(`Change order status to ${nextStatus}?`)) {
			return;
		}

		void action(
			() =>
				api.patch(`/orders/admin/${id}/status`, {
					status: nextStatus,
					note,
				}),
			"Order status updated",
		);
	}

	function confirmPayment() {
		if (!window.confirm("Confirm that COD payment was collected?")) {
			return;
		}

		void action(
			() =>
				api.patch(`/orders/admin/${id}/payment`, {
					status: "Paid",
				}),
			"Payment confirmed",
		);
	}

	if (!user) {
		return <Alert severity="warning">Please sign in.</Alert>;
	}

	if (loading) {
		return <CircularProgress />;
	}

	if (!data) {
		return <Alert severity="error">{error || "Order not found"}</Alert>;
	}

	const { order, items, payments, history } = data;

	const allowed = transitions[order.Status] || [];

	const pendingCOD = payments.some(
		(payment) => payment.PaymentCode === "COD" && payment.Status === "Pending",
	);

	return (
		<Stack spacing={3}>
			<Button
				component={Link}
				to={admin ? "/admin/orders" : "/orders"}
				sx={{ alignSelf: "flex-start" }}
			>
				Back to orders
			</Button>

			{error && <Alert severity="error">{error}</Alert>}

			{notice && <Alert severity="success">{notice}</Alert>}

			{/* Order information */}

			<Card sx={{ p: 3 }}>
				<Stack
					direction="row"
					justifyContent="space-between"
					alignItems="center"
				>
					<Typography variant="h5" fontWeight={800}>
						Order details
					</Typography>

					<StatusChip status={order.Status} />
				</Stack>

				<Typography
					sx={{
						my: 2,
						overflowWrap: "anywhere",
					}}
				>
					{order.OrderNumber}
				</Typography>

				<Typography color="text.secondary">
					{formatDate(order.CreatedAt)}
				</Typography>

				<Divider sx={{ my: 2 }} />

				<Typography fontWeight={700}>Delivery information</Typography>

				<Typography>{order.RecipientName}</Typography>

				<Typography>{order.Phone}</Typography>

				<Typography>{order.ShippingAddress}</Typography>
			</Card>

			{/* Purchased products */}

			<Card sx={{ p: 3 }}>
				<Typography variant="h6" fontWeight={700} mb={2}>
					Purchased products
				</Typography>

				<Stack spacing={2}>
					{items.map((item) => (
						<Box key={item.Id}>
							<Stack direction="row" justifyContent="space-between">
								<Box>
									<Typography fontWeight={700}>{item.ProductName}</Typography>

									<Typography color="text.secondary">
										{money(item.UnitPrice)}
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

				<Stack spacing={1} mt={3}>
					<Stack direction="row" justifyContent="space-between">
						<Typography>Subtotal</Typography>
						<Typography>{money(order.Subtotal)}</Typography>
					</Stack>

					<Stack direction="row" justifyContent="space-between">
						<Typography>Shipping fee</Typography>
						<Typography>{money(order.ShippingFee)}</Typography>
					</Stack>

					<Divider />

					<Stack direction="row" justifyContent="space-between">
						<Typography fontWeight={800}>Total</Typography>

						<Typography variant="h5" fontWeight={800}>
							{money(order.TotalAmount)}
						</Typography>
					</Stack>
				</Stack>
			</Card>

			{/* Payment information */}

			<Card sx={{ p: 3 }}>
				<Typography variant="h6" fontWeight={700} mb={2}>
					Payment information
				</Typography>

				{payments.map((payment) => (
					<Stack key={payment.Id} spacing={1} mb={2}>
						<Typography>{payment.PaymentMethod}</Typography>

						<Typography>Amount: {money(payment.Amount)}</Typography>

						<Box>
							<StatusChip status={payment.Status} />
						</Box>

						<Typography color="text.secondary">
							Paid at: {formatDate(payment.PaidAt)}
						</Typography>
					</Stack>
				))}

				{admin && pendingCOD && order.Status === "Delivered" && (
					<Button
						variant="contained"
						color="success"
						disabled={busy}
						onClick={confirmPayment}
					>
						Confirm COD payment
					</Button>
				)}
			</Card>

			{/* Order tracking */}

			<Card sx={{ p: 3 }}>
				<Typography variant="h6" fontWeight={700} mb={3}>
					Order tracking
				</Typography>

				<Stack spacing={2}>
					{history.map((item, index) => (
						<Box
							key={item.Id}
							sx={{
								pl: 2,
								borderLeft:
									index === history.length - 1
										? "3px solid #16a34a"
										: "3px solid #d1d5db",
							}}
						>
							<StatusChip status={item.NewStatus} />

							<Typography sx={{ mt: 1 }}>{item.Note}</Typography>

							<Typography variant="caption" color="text.secondary">
								{formatDate(item.CreatedAt)}
							</Typography>
						</Box>
					))}
				</Stack>
			</Card>

			{/* Administrator actions */}

			{admin && allowed.length > 0 && (
				<Card sx={{ p: 3 }}>
					<Stack spacing={2}>
						<Typography variant="h6" fontWeight={700}>
							Update order status
						</Typography>

						<TextField
							select
							label="New status"
							value={nextStatus}
							disabled={busy}
							onChange={(event) => setNextStatus(event.target.value)}
						>
							{allowed.map((status) => (
								<MenuItem key={status} value={status}>
									{status}
								</MenuItem>
							))}
						</TextField>

						<TextField
							label="Note"
							multiline
							rows={2}
							value={note}
							disabled={busy}
							slotProps={{ htmlInput: { maxLength: 250 } }}
							onChange={(event) => setNote(event.target.value)}
						/>

						<Button
							variant="contained"
							disabled={busy || !nextStatus}
							onClick={updateStatus}
						>
							Update status
						</Button>
					</Stack>
				</Card>
			)}

			{/* Customer cancellation */}

			{!admin && order.Status === "Pending" && (
				<Card sx={{ p: 3 }}>
					<Stack spacing={2}>
						<Typography variant="h6" fontWeight={700}>
							Cancel order
						</Typography>

						<TextField
							label="Cancellation reason"
							multiline
							rows={2}
							value={note}
							disabled={busy}
							slotProps={{ htmlInput: { maxLength: 250 } }}
							onChange={(event) => setNote(event.target.value)}
						/>

						<Button
							color="error"
							variant="outlined"
							disabled={busy}
							onClick={cancelOrder}
						>
							Cancel order
						</Button>
					</Stack>
				</Card>
			)}
		</Stack>
	);
}
