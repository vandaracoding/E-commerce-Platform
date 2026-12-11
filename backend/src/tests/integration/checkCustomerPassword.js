import bcrypt from "bcryptjs";
import { db } from "../../db.js";

try {
	if (
		process.env.NODE_ENV !== "test" ||
		process.env.DB_NAME !== "E_commerce_Test"
	) {
		throw new Error("Test environment required.");
	}

	const [database] = await db.query("SELECT DB_NAME() AS DatabaseName");

	if (database[0].DatabaseName !== "E_commerce_Test") {
		throw new Error("Incorrect database connection.");
	}

	const email = process.env.TEST_CUSTOMER_EMAIL;
	const password = process.env.TEST_CUSTOMER_PASSWORD;

	if (!email || !password) {
		throw new Error("Missing Customer credentials.");
	}

	const [users] = await db.query(
		`SELECT Id, Name, Email, Role, Active, PasswordHash
         FROM dbo.Users
         WHERE Email = :email`,
		{
			replacements: { email },
		},
	);

	if (users.length === 0) {
		throw new Error("Customer account not found.");
	}

	const user = users[0];

	const passwordMatches = user.PasswordHash
		? await bcrypt.compare(password, user.PasswordHash)
		: false;

	console.table({
		Database: database[0].DatabaseName,
		UserId: user.Id,
		Name: user.Name,
		Email: user.Email,
		Role: user.Role,
		Active: user.Active,
		PasswordLength: password.length,
		HashLength: user.PasswordHash?.length ?? 0,
		PasswordMatches: passwordMatches,
	});

	if (passwordMatches) {
		console.log("PASS: Password is correct.");
	} else {
		console.error("FAIL: Password does not match.");
		process.exitCode = 1;
	}
} catch (error) {
	console.error(error.message);
	process.exitCode = 1;
} finally {
	await db.close();
}
