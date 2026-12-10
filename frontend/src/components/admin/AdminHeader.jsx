import { useState } from "react";

import {
	AppBar,
	Avatar,
	Box,
	Chip,
	Divider,
	IconButton,
	ListItemIcon,
	Menu,
	MenuItem,
	Stack,
	Toolbar,
	Tooltip,
	Typography,
} from "@mui/material";

import { Link } from "react-router-dom";

import useAuth from "../../hooks/useAuth.js";

import { ADMIN_LAYOUT } from "../../constants/adminNavigation.js";

import AdminIcon from "./AdminIcon.jsx";

export default function AdminHeader({ onToggleSidebar }) {
	const { user, logout, loading } = useAuth();

	const [anchorEl, setAnchorEl] = useState(null);

	const menuOpen = Boolean(anchorEl);

	const initials =
		(user?.Name || "Administrator")
			.trim()
			.split(/\s+/)
			.slice(0, 2)
			.map((name) => name.charAt(0))
			.join("")
			.toUpperCase() || "A";

	const closeMenu = () => {
		setAnchorEl(null);
	};

	const handleLogout = async () => {
		closeMenu();
		await logout();
	};

	return (
		<AppBar
			position="sticky"
			elevation={0}
			color="inherit"
			sx={{
				bgcolor: "background.paper",
				color: "text.primary",
				borderBottom: "1px solid",
				borderColor: "divider",
				zIndex: 1100,
			}}
		>
			<Toolbar
				sx={{
					minHeight: `${ADMIN_LAYOUT.HEADER_HEIGHT}px !important`,
					gap: 2,
				}}
			>
				{/* Sidebar toggle */}

				<Tooltip title="Toggle navigation">
					<IconButton
						edge="start"
						aria-label="Toggle navigation"
						onClick={onToggleSidebar}
					>
						<AdminIcon name="menu" />
					</IconButton>
				</Tooltip>

				{/* Header title */}

				<Box sx={{ flexGrow: 1, minWidth: 0 }}>
					<Typography
						variant="h6"
						fontWeight={700}
						noWrap
						sx={{
							fontSize: {
								xs: 15,
								sm: 18,
							},
						}}
					>
						Administration
					</Typography>

					<Typography
						variant="caption"
						color="text.secondary"
						sx={{
							display: {
								xs: "none",
								sm: "block",
							},
						}}
					>
						PrismTech Management Portal
					</Typography>
				</Box>

				<Chip
					icon={<AdminIcon name="shield" />}
					label="Administrator"
					color="primary"
					variant="outlined"
					size="small"
					sx={{
						display: {
							xs: "none",
							md: "inline-flex",
						},
					}}
				/>

				{/* User profile */}

				<Stack direction="row" alignItems="center" spacing={1.5}>
					<Box
						sx={{
							display: {
								xs: "none",
								sm: "block",
							},
							textAlign: "right",
						}}
					>
						<Typography variant="body2" fontWeight={700}>
							{user?.Name}
						</Typography>

						<Typography variant="caption" color="text.secondary">
							{user?.Role}
						</Typography>
					</Box>

					<Tooltip title="Account menu">
						<IconButton
							onClick={(event) => setAnchorEl(event.currentTarget)}
							aria-label="Account menu"
							aria-haspopup="true"
							aria-expanded={menuOpen}
							aria-controls={menuOpen ? "admin-profile-menu" : undefined}
							sx={{ p: 0 }}
						>
							<Avatar
								sx={{
									width: 40,
									height: 40,
									bgcolor: "primary.main",
									fontWeight: 700,
									fontSize: 15,
								}}
							>
								{initials}
							</Avatar>
						</IconButton>
					</Tooltip>
				</Stack>

				{/* Profile dropdown */}

				<Menu
					id="admin-profile-menu"
					anchorEl={anchorEl}
					open={menuOpen}
					onClose={closeMenu}
					anchorOrigin={{
						vertical: "bottom",
						horizontal: "right",
					}}
					transformOrigin={{
						vertical: "top",
						horizontal: "right",
					}}
					PaperProps={{
						sx: {
							mt: 1.5,
							minWidth: 240,
							maxWidth: "90vw",
						},
					}}
				>
					<Box sx={{ px: 2, py: 1.5 }}>
						<Typography fontWeight={700}>{user?.Name}</Typography>

						<Typography
							variant="body2"
							color="text.secondary"
							sx={{
								overflowWrap: "anywhere",
							}}
						>
							{user?.Email}
						</Typography>

						<Chip
							label={user?.Role}
							size="small"
							color="primary"
							sx={{ mt: 1 }}
						/>
					</Box>

					<Divider />

					<MenuItem component={Link} to="/admin/dashboard" onClick={closeMenu}>
						<ListItemIcon>
							<AdminIcon name="dashboard" />
						</ListItemIcon>
						Dashboard
					</MenuItem>

					<MenuItem component={Link} to="/" onClick={closeMenu}>
						<ListItemIcon>
							<AdminIcon name="store" />
						</ListItemIcon>
						View Storefront
					</MenuItem>

					<Divider />

					<MenuItem
						onClick={handleLogout}
						disabled={loading}
						sx={{ color: "error.main" }}
					>
						<ListItemIcon>
							<AdminIcon name="logout" color="error" />
						</ListItemIcon>
						Logout
					</MenuItem>
				</Menu>
			</Toolbar>
		</AppBar>
	);
}
