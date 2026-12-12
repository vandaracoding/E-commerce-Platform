import SvgIcon from "@mui/material/SvgIcon";

const ICON_PATHS = {
	dollar: (
		<>
			<path d="M12 2v20" />
			<path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
		</>
	),

	wallet: (
		<>
			<rect x="3" y="5" width="18" height="15" rx="2" />
			<path d="M3 8h18M15 12h6v5h-6a2.5 2.5 0 0 1 0-5Z" />
		</>
	),

	creditCard: (
		<>
			<rect x="2" y="5" width="20" height="14" rx="2" />
			<path d="M2 10h20M6 15h4" />
		</>
	),

	cash: (
		<>
			<rect x="2" y="5" width="20" height="14" rx="2" />
			<circle cx="12" cy="12" r="3" />
			<path d="M5 12h1M18 12h1" />
		</>
	),

	clock: (
		<>
			<circle cx="12" cy="12" r="9" />
			<path d="M12 7v5l3 2" />
		</>
	),

	orders: (
		<>
			<rect x="5" y="5" width="14" height="16" rx="2" />
			<rect x="9" y="2" width="6" height="5" rx="1" />
			<path d="M9 12h6M9 16h6" />
		</>
	),

	package: (
		<>
			<path d="m12 3 9 5-9 5-9-5 9-5Z" />
			<path d="M3 8v8l9 5 9-5V8M12 13v8" />
			<path d="m7.5 5.5 9 5" />
		</>
	),

	truck: (
		<>
			<path d="M2 5h13v12H2zM15 9h4l3 4v4h-7" />
			<circle cx="6" cy="18" r="2" />
			<circle cx="18" cy="18" r="2" />
		</>
	),

	check: (
		<>
			<circle cx="12" cy="12" r="9" />
			<path d="m8 12 3 3 5-6" />
		</>
	),

	cancel: (
		<>
			<circle cx="12" cy="12" r="9" />
			<path d="m9 9 6 6m0-6-6 6" />
		</>
	),

	chart: (
		<>
			<path d="M3 3v18h18M8 17v-5M13 17V8M18 17V5" />
		</>
	),

	users: (
		<>
			<circle cx="9" cy="8" r="3" />
			<path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5v1" />
		</>
	),

	userPlus: (
		<>
			<circle cx="9" cy="8" r="3" />
			<path d="M3 20v-2a6 6 0 0 1 12 0v2M19 8v6M16 11h6" />
		</>
	),

	warning: (
		<>
			<path d="M12 3 2 21h20L12 3Z" />
			<path d="M12 9v5M12 17h.01" />
		</>
	),
};

export default function KpiIcon({ name = "chart", ...props }) {
	return (
		<SvgIcon {...props}>
			<g
				fill="none"
				stroke="currentColor"
				strokeWidth="1.7"
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				{ICON_PATHS[name] ?? ICON_PATHS.chart}
			</g>
		</SvgIcon>
	);
}
