import SvgIcon from "@mui/material/SvgIcon";

const ICON_PATHS = {
	dashboard: "M3 3h8v8H3V3zm10 0h8v5h-8V3zM3 13h8v8H3v-8zm10-3h8v11h-8V10z",

	products:
		"M12 2 2 7v10l10 5 10-5V7L12 2zm0 2.2L18.6 7 12 10.3 5.4 7 12 4.2zM4 8.6l7 3.5v7.5l-7-3.5V8.6zm9 11v-7.5l7-3.5v7.5l-7 3.5z",

	orders:
		"M7 4V2h2v2h6V2h2v2h3v18H4V4h3zm-1 2v14h12V6H6zm2 3h8v2H8V9zm0 4h8v2H8v-2zm0 4h5v2H8v-2z",

	inventory:
		"M2 9 12 3l10 6v12H2V9zm2 1.2V19h2v-7h12v7h2v-8.8L12 5.4l-8 4.8zM8 14v2h8v-2H8zm0 4v1h8v-1H8z",

	menu: "M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z",

	close:
		"m6.4 5 5.6 5.6L17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4 6.4 5z",

	chevronLeft: "m15.4 7.4-4.6 4.6 4.6 4.6L14 18l-6-6 6-6 1.4 1.4z",

	chevronRight: "m8.6 7.4 4.6 4.6-4.6 4.6L10 18l6-6-6-6-1.4 1.4z",

	store:
		"M3 3h18l1 6v2h-2v10H4V11H2V9l1-6zm2 2-.7 4h15.4L19 5H5zm1 6v8h5v-6h7v-2H6zm7 4v4h5v-4h-5z",

	logout:
		"M3 3h10v2H5v14h8v2H3V3zm13 4 5 5-5 5-1.4-1.4 2.6-2.6H9v-2h8.2l-2.6-2.6L16 7z",

	home: "m12 3 10 9h-3v9h-5v-6h-4v6H5v-9H2l10-9z",

	arrowRight: "M4 11h12l-5-5 1.4-1.4L20 12l-7.6 7.4L11 18l5-5H4v-2z",

	person:
		"M12 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM3 21v-2c0-3.3 6-5 9-5s9 1.7 9 5v2H3z",

	shield:
		"M12 2 3 6v6c0 5 4 9 9 10 5-1 9-5 9-10V6l-9-4zm-1 14-4-4 1.4-1.4 2.6 2.6 4.6-4.6L17 10l-6 6z",
};

export default function AdminIcon({ name, ...props }) {
	return (
		<SvgIcon {...props}>
			<path d={ICON_PATHS[name] || ICON_PATHS.dashboard} />
		</SvgIcon>
	);
}
