import { toChartNumber } from "./dashboardChartData.js";

const currencyFormatter = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	minimumFractionDigits: 2,
	maximumFractionDigits: 2,
});

const compactCurrencyFormatter = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	notation: "compact",
	maximumFractionDigits: 1,
});

const integerFormatter = new Intl.NumberFormat("en-US", {
	maximumFractionDigits: 0,
});

const compactNumberFormatter = new Intl.NumberFormat("en-US", {
	notation: "compact",
	maximumFractionDigits: 1,
});

export function formatChartCurrency(value) {
	const number = toChartNumber(value);

	return number === null ? "—" : currencyFormatter.format(number);
}

export function formatCompactCurrency(value) {
	const number = toChartNumber(value);

	return number === null ? "—" : compactCurrencyFormatter.format(number);
}

export function formatChartInteger(value) {
	const number = toChartNumber(value);

	return number === null ? "—" : integerFormatter.format(number);
}

export function formatCompactNumber(value) {
	const number = toChartNumber(value);

	return number === null ? "—" : compactNumberFormatter.format(number);
}

export function formatChartPercentage(value) {
	const number = toChartNumber(value);

	return number === null ? "—" : `${number.toFixed(1)}%`;
}
