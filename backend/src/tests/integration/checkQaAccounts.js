const BASE_URL = process.env.TEST_BASE_URL;

if (
	process.env.NODE_ENV !== "test" ||
	BASE_URL !== "http://localhost:4001/api"
) {
	throw new Error("Only the isolated test API is allowed.");
}

const accounts = [
	{
		prefix: "TEST_ADMIN",
		role: "Administrator",
	},
	{
		prefix: "TEST_SELLER_A",
		role: "Seller",
	},
	{
		prefix: "TEST_SELLER_B",
		role: "Seller",
	},
	{
		prefix: "TEST_CUSTOMER",
		role: "Customer",
	},
];

const results = [];

for (const account of accounts) {
	const email = process.env[`${account.prefix}_EMAIL`];

	const password = process.env[`${account.prefix}_PASSWORD`];

	let refreshToken;

	const result = {
		Account: account.prefix,
		ExpectedRole: account.role,
		ActualRole: "-",
		HTTP: "-",
		Status: "FAIL",
		Message: "",
	};

	try {
		if (!email || !password) {
			throw new Error("Missing credentials");
		}

		const response = await fetch(`${BASE_URL}/auth/login`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				email,
				password,
			}),
			signal: AbortSignal.timeout(15000),
		});

		result.HTTP = response.status;

		const data = await response.json();

		refreshToken = data.refreshToken;

		result.ActualRole = data.user?.Role ?? "-";

		if (!response.ok) {
			throw new Error(data.error || "Login failed");
		}

		if (data.user?.Role !== account.role) {
			throw new Error("Incorrect account role");
		}

		if (!data.accessToken || !refreshToken) {
			throw new Error("Missing authentication tokens");
		}

		result.Status = "PASS";
		result.Message = "Login successful";
	} catch (error) {
		result.Message = error.message;
	} finally {
		if (refreshToken) {
			try {
				const logout = await fetch(`${BASE_URL}/auth/logout`, {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify({
						refreshToken,
					}),
					signal: AbortSignal.timeout(15000),
				});

				if (!logout.ok) {
					throw new Error("Logout rejected");
				}
			} catch {
				result.Status = "FAIL";
				result.Message += "; Logout failed";
			}
		}
	}

	results.push(result);
}

console.table(results);

const failed = results.filter((result) => result.Status === "FAIL").length;

console.log(`Total accounts: ${results.length}`);
console.log(`Passed: ${results.length - failed}`);
console.log(`Failed: ${failed}`);

process.exitCode = failed > 0 ? 1 : 0;
