import React, { useCallback, useEffect, useRef, useState } from "react";

import {
	Alert,
	Box,
	Button,
	Card,
	Stack,
	TextField,
	Typography,
} from "@mui/material";

import useAuth from "../../hooks/useAuth.js";

import { ROLES } from "../../constants/roles.js";

import { getApiError } from "../../services/api.js";

import taxonomyService from "../../services/taxonomyService.js";

import PageHeader from "../common/PageHeader.jsx";

import LoadingState from "../common/LoadingState.jsx";

import ErrorState from "../common/ErrorState.jsx";

export default function TaxonomyManager({
	resource,
	title,
	singular,
	subtitle,
}) {
	const { user } = useAuth();

	const isAdmin = user?.Role === ROLES.ADMIN;

	const [items, setItems] = useState([]);
	const [name, setName] = useState("");
	const [editingId, setEditingId] = useState(null);
	const [search, setSearch] = useState("");

	const [loading, setLoading] = useState(true);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const [loadError, setLoadError] = useState("");
	const [notice, setNotice] = useState("");

	const controllerRef = useRef(null);
	const mountedRef = useRef(false);
	const mutationLock = useRef(false);

	const load = useCallback(async () => {
		controllerRef.current?.abort();

		const controller = new AbortController();

		controllerRef.current = controller;

		setLoading(true);
		setLoadError("");

		try {
			const result = await taxonomyService.getAll(resource, controller.signal);

			if (!controller.signal.aborted) {
				if (!Array.isArray(result)) {
					throw new Error("Unexpected taxonomy response.");
				}

				setItems(result);
			}
		} catch (requestError) {
			if (!controller.signal.aborted) {
				setLoadError(getApiError(requestError));
			}
		} finally {
			if (!controller.signal.aborted) {
				setLoading(false);
			}
		}
	}, [resource]);

	useEffect(() => {
		mountedRef.current = true;

		if (isAdmin) {
			void load();
		}

		return () => {
			mountedRef.current = false;
			controllerRef.current?.abort();
		};
	}, [isAdmin, user?.Id, load]);

	function clearForm() {
		setName("");
		setEditingId(null);
	}

	async function mutate(operation, successMessage, afterSuccess) {
		if (mutationLock.current) return;

		mutationLock.current = true;

		setBusy(true);
		setError("");
		setNotice("");

		try {
			await operation();

			if (!mountedRef.current) return;

			afterSuccess?.();

			setNotice(successMessage);

			await load();
		} catch (requestError) {
			if (mountedRef.current) {
				setError(getApiError(requestError));
			}
		} finally {
			mutationLock.current = false;

			if (mountedRef.current) {
				setBusy(false);
			}
		}
	}

	async function save(event) {
		event.preventDefault();

		const cleanName = name.trim();

		if (!cleanName) {
			setError(`Enter a valid ${singular.toLowerCase()} name.`);

			return;
		}

		const editing = editingId !== null;

		await mutate(
			() =>
				editing
					? taxonomyService.update(resource, editingId, cleanName)
					: taxonomyService.create(resource, cleanName),

			`${singular} ${editing ? "updated" : "created"} successfully.`,

			clearForm,
		);
	}

	async function remove(item) {
		if (!window.confirm(`Delete "${item.Name}"?`)) {
			return;
		}

		await mutate(
			() => taxonomyService.remove(resource, item.Id),

			`${singular} deleted successfully.`,

			() => {
				if (editingId === item.Id) {
					clearForm();
				}
			},
		);
	}

	if (!isAdmin) {
		return <Alert severity="warning">Administrator access required.</Alert>;
	}

	const filteredItems = items.filter((item) =>
		String(item.Name ?? "")
			.toLowerCase()
			.includes(search.trim().toLowerCase()),
	);

	return (
		<Stack spacing={3}>
			<PageHeader
				title={title}
				subtitle={subtitle}
				actions={
					<Button
						variant="outlined"
						disabled={loading || busy}
						onClick={() => void load()}
					>
						Refresh
					</Button>
				}
			/>

			{error && (
				<Alert severity="error" onClose={() => setError("")}>
					{error}
				</Alert>
			)}

			{notice && (
				<Alert severity="success" onClose={() => setNotice("")}>
					{notice}
				</Alert>
			)}

			<Card sx={{ p: 3 }}>
				<Stack component="form" spacing={2} onSubmit={save}>
					<Typography variant="h6" fontWeight={800}>
						{editingId !== null ? `Edit ${singular}` : `New ${singular}`}
					</Typography>

					<TextField
						label={`${singular} name`}
						value={name}
						onChange={(event) => setName(event.target.value)}
						required
						disabled={busy || loading || Boolean(loadError)}
						fullWidth
					/>

					<Stack direction="row" spacing={1}>
						<Button
							type="submit"
							variant="contained"
							disabled={busy || loading || Boolean(loadError) || !name.trim()}
						>
							{busy ? "Saving..." : editingId !== null ? "Update" : "Create"}
						</Button>

						<Button type="button" disabled={busy} onClick={clearForm}>
							Clear
						</Button>
					</Stack>
				</Stack>
			</Card>

			{loading ? (
				<LoadingState message={`Loading ${title.toLowerCase()}...`} />
			) : loadError ? (
				<ErrorState message={loadError} onRetry={() => void load()} />
			) : (
				<>
					<TextField
						label={`Search ${title.toLowerCase()}`}
						value={search}
						onChange={(event) => setSearch(event.target.value)}
						size="small"
						fullWidth
					/>

					<Typography color="text.secondary">
						{filteredItems.length} of {items.length} records
					</Typography>

					{!filteredItems.length ? (
						<Alert severity="info">No matching records.</Alert>
					) : (
						<Stack spacing={1.5}>
							{filteredItems.map((item) => (
								<Card key={item.Id} sx={{ p: 2 }}>
									<Stack
										direction={{
											xs: "column",
											sm: "row",
										}}
										alignItems={{
											xs: "stretch",
											sm: "center",
										}}
										spacing={2}
									>
										<Box sx={{ flex: 1 }}>
											<Typography fontWeight={700}>{item.Name}</Typography>

											<Typography variant="caption" color="text.secondary">
												ID: {item.Id}
											</Typography>
										</Box>

										<Stack direction="row" spacing={1}>
											<Button
												disabled={busy}
												onClick={() => {
													setEditingId(item.Id);
													setName(item.Name);
													setError("");
													setNotice("");
												}}
											>
												Edit
											</Button>

											<Button
												color="error"
												disabled={busy}
												onClick={() => void remove(item)}
											>
												Delete
											</Button>
										</Stack>
									</Stack>
								</Card>
							))}
						</Stack>
					)}
				</>
			)}
		</Stack>
	);
}
