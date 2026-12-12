import {
	Box,
	Button,
	Divider,
	Drawer,
	IconButton,
	List,
	ListItemButton,
	ListItemIcon,
	ListItemText,
	Stack,
	Tooltip,
	Typography,
} from "@mui/material";

import { Link, useLocation } from "react-router-dom";

import useAuth from "../../hooks/useAuth.js";

import {
	ADMIN_NAVIGATION,
	ADMIN_LAYOUT,
} from "../../constants/adminNavigation.js";

import AdminIcon from "./AdminIcon.jsx";

export default function AdminSidebar({
	isMobile,
	mobileOpen,
	onMobileClose,
	collapsed,
	onToggleCollapse,
}) {
	const location = useLocation();

	const { logout, loading } = useAuth();

	const compact = !isMobile && collapsed;

	const drawerWidth = compact
		? ADMIN_LAYOUT.COLLAPSED_DRAWER_WIDTH
		: ADMIN_LAYOUT.DRAWER_WIDTH;

	const handleNavigation = () => {
		if (isMobile) {
			onMobileClose();
		}
	};

	const handleLogout = async () => {
		handleNavigation();
		await logout();
	};

	const drawerContent = (
		<Box
			sx={{
				height: "100%",
				display: "flex",
				flexDirection: "column",
				bgcolor: "#17152e",
				color: "#ffffff",
				overflowX: "hidden",
			}}
		>
			{/* Brand */}

			<Stack
				direction="row"
				alignItems="center"
				justifyContent={compact ? "center" : "space-between"}
				sx={{
					minHeight: ADMIN_LAYOUT.HEADER_HEIGHT,
					px: compact ? 1 : 2,
				}}
			>
				<Stack direction="row" alignItems="center" spacing={1}>
					<Box
						sx={{
							width: 34,
							height: 34,
							borderRadius: 2,
							bgcolor: "#5945e8",
							display: "grid",
							placeItems: "center",
							flexShrink: 0,
						}}
					>
						<Typography fontSize={22} fontWeight={800}>
							◈
						</Typography>
					</Box>

					{!compact && (
						<Typography variant="h6" fontWeight={800} noWrap>
							PrismTech
						</Typography>
					)}
				</Stack>

				{isMobile && (
					<IconButton
						aria-label="Close navigation"
						onClick={onMobileClose}
						sx={{ color: "#ffffff" }}
					>
						<AdminIcon name="close" />
					</IconButton>
				)}
			</Stack>

			{!compact && (
				<Typography
					variant="caption"
					sx={{
						px: 2.5,
						pb: 2,
						color: "#a5a2bc",
						letterSpacing: 1,
					}}
				>
					ADMINISTRATOR PORTAL
				</Typography>
			)}

			<Divider
				sx={{
					borderColor: "rgba(255,255,255,0.1)",
				}}
			/>

			{/* Main navigation */}

			<Box
				component="nav"
				aria-label="Administrator navigation"
				sx={{
					flexGrow: 1,
					overflowY: "auto",
					py: 2,
				}}
			>
				{!compact && (
					<Typography
						variant="caption"
						sx={{
							px: 2.5,
							color: "#a5a2bc",
							fontWeight: 700,
							letterSpacing: 1,
						}}
					>
						WORKSPACE
					</Typography>
				)}

				<List sx={{ px: 1.25 }}>
					{ADMIN_NAVIGATION.map((item) => {
						const selected =
							location.pathname === item.path ||
							location.pathname.startsWith(item.path + "/");

						return (
							<Tooltip
								key={item.path}
								title={compact ? item.label : ""}
								placement="right"
							>
								<ListItemButton
									component={Link}
									to={item.path}
									selected={selected}
									aria-label={item.label}
									aria-current={selected ? "page" : undefined}
									onClick={handleNavigation}
									sx={{
										mb: 0.75,
										minHeight: 46,
										borderRadius: 2,
										color: "#c9c6db",
										justifyContent: compact ? "center" : "flex-start",
										px: compact ? 1 : 1.5,

										"&:hover": {
											bgcolor: "rgba(255,255,255,0.08)",
										},

										"&.Mui-selected": {
											bgcolor: "#5945e8",
											color: "#ffffff",
										},

										"&.Mui-selected:hover": {
											bgcolor: "#4030b8",
										},
									}}
								>
									<ListItemIcon
										sx={{
											minWidth: compact ? 0 : 38,
											color: "inherit",
										}}
									>
										<AdminIcon name={item.icon} />
									</ListItemIcon>

									{!compact && (
										<ListItemText
											primary={item.label}
											primaryTypographyProps={{
												fontSize: 14,
												fontWeight: selected ? 600 : 500,
											}}
										/>
									)}
								</ListItemButton>
							</Tooltip>
						);
					})}
				</List>
			</Box>

			<Divider
				sx={{
					borderColor: "rgba(255,255,255,0.1)",
				}}
			/>

			{/* Bottom navigation */}

			<List sx={{ px: 1.25, py: 1 }}>
				<Tooltip title={compact ? "Storefront" : ""} placement="right">
					<ListItemButton
						component={Link}
						to="/"
						aria-label="Open storefront"
						onClick={handleNavigation}
						sx={{
							borderRadius: 2,
							color: "#c9c6db",
							justifyContent: compact ? "center" : "flex-start",
							px: compact ? 1 : 1.5,
						}}
					>
						<ListItemIcon
							sx={{
								minWidth: compact ? 0 : 38,
								color: "inherit",
							}}
						>
							<AdminIcon name="store" />
						</ListItemIcon>

						{!compact && <ListItemText primary="Storefront" />}
					</ListItemButton>
				</Tooltip>

				<Tooltip title={compact ? "Logout" : ""} placement="right">
					<ListItemButton
						onClick={handleLogout}
						disabled={loading}
						aria-label="Logout"
						sx={{
							borderRadius: 2,
							color: "#c9c6db",
							justifyContent: compact ? "center" : "flex-start",
							px: compact ? 1 : 1.5,
						}}
					>
						<ListItemIcon
							sx={{
								minWidth: compact ? 0 : 38,
								color: "inherit",
							}}
						>
							<AdminIcon name="logout" />
						</ListItemIcon>

						{!compact && (
							<ListItemText primary={loading ? "Please wait..." : "Logout"} />
						)}
					</ListItemButton>
				</Tooltip>
			</List>

			{/* Desktop collapse control */}

			{!isMobile && (
				<Box sx={{ p: 1.5 }}>
					<Button
						fullWidth
						onClick={onToggleCollapse}
						aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
						sx={{
							color: "#c9c6db",
							minWidth: 0,
							border: "1px solid #39364e",
						}}
					>
						<AdminIcon name={compact ? "chevronRight" : "chevronLeft"} />

						{!compact && "Collapse"}
					</Button>
				</Box>
			)}

			{!compact && (
				<Typography
					variant="caption"
					textAlign="center"
					sx={{
						pb: 2,
						color: "#a5a2bc",
					}}
				>
					PrismTech · Phase 4
				</Typography>
			)}
		</Box>
	);

	return (
		<Drawer
			variant={isMobile ? "temporary" : "permanent"}
			open={isMobile ? mobileOpen : true}
			onClose={onMobileClose}
			ModalProps={isMobile ? { keepMounted: true } : undefined}
			sx={{
				width: isMobile ? 0 : drawerWidth,
				flexShrink: 0,

				"& .MuiDrawer-paper": {
					width: drawerWidth,
					boxSizing: "border-box",
					bgcolor: "#17152e",
					borderRight: 0,
					transition: (theme) =>
						theme.transitions.create("width", {
							duration: 200,
						}),
				},
			}}
		>
			{drawerContent}
		</Drawer>
	);
}
