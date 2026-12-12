import { createTheme } from "@mui/material/styles";

const theme = createTheme({
	palette: {
		mode: "light",

		primary: {
			main: "#5945e8",
			light: "#8172f5",
			dark: "#4030b8",
			contrastText: "#ffffff",
		},

		secondary: {
			main: "#17152e",
			contrastText: "#ffffff",
		},

		background: {
			default: "#f5f6fa",
			paper: "#ffffff",
		},

		text: {
			primary: "#17152e",
			secondary: "#64748b",
		},

		success: {
			main: "#15803d",
		},

		error: {
			main: "#dc2626",
		},

		warning: {
			main: "#d97706",
		},

		info: {
			main: "#2563eb",
		},

		divider: "#e2e8f0",
	},

	typography: {
		fontFamily: '"Inter", "Roboto", "Arial", sans-serif',

		h1: {
			fontWeight: 800,
		},

		h2: {
			fontWeight: 800,
		},

		h3: {
			fontWeight: 700,
		},

		h4: {
			fontWeight: 700,
		},

		h5: {
			fontWeight: 700,
		},

		h6: {
			fontWeight: 600,
		},

		button: {
			fontWeight: 600,
			textTransform: "none",
		},
	},

	shape: {
		borderRadius: 14,
	},

	components: {
		MuiButton: {
			defaultProps: {
				disableElevation: true,
			},

			styleOverrides: {
				root: {
					borderRadius: 10,
					padding: "9px 18px",
					textTransform: "none",
				},
			},
		},

		MuiCard: {
			styleOverrides: {
				root: {
					borderRadius: 14,
					border: "1px solid #e2e8f0",
					boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
				},
			},
		},

		MuiPaper: {
			styleOverrides: {
				root: {
					backgroundImage: "none",
				},
			},
		},

		MuiTextField: {
			defaultProps: {
				variant: "outlined",
			},
		},

		MuiTableCell: {
			styleOverrides: {
				head: {
					fontWeight: 700,
					backgroundColor: "#f8fafc",
				},
			},
		},

		MuiChip: {
			styleOverrides: {
				root: {
					fontWeight: 600,
				},
			},
		},

		MuiAlert: {
			styleOverrides: {
				root: {
					borderRadius: 10,
				},
			},
		},

		MuiAppBar: {
			defaultProps: {
				elevation: 0,
			},
		},
	},
});

export default theme;
