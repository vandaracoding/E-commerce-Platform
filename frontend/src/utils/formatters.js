const currencyFormatter = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	minimumFractionDigits: 2,
	maximumFractionDigits: 2,
});

export function formatCurrency(value) {
	if (value === null || value === undefined || value === "") {
		return "—";
	}

	const amount = Number(value);

	return Number.isFinite(amount) ? currencyFormatter.format(amount) : "—";
}

export function formatNumber(value) {
	if (value === null || value === undefined || value === "") {
		return "—";
	}

	const number = Number(value);

	return Number.isFinite(number) ? number.toLocaleString("en-US") : "—";
}

export function formatDateTime(value) {
	if (!value) return "—";

	const date = new Date(value);

	if (Number.isNaN(date.getTime())) {
		return "—";
	}

	return new Intl.DateTimeFormat("en-GB", {
		dateStyle: "medium",
		timeStyle: "short",
	}).format(date);
}
