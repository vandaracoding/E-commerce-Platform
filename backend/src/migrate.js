import { db } from "./db.js";
import { readFile } from "node:fs/promises";

const migrations = [
	"001_catalog.sql",
	"003_auth_products.sql",
	"005_cart.sql",
	"006_wishlist.sql",
	"007_checkout.sql",
	"008_inventory_control.sql",
];

try {
	await db.authenticate();

	console.log("SQL Server connected successfully.");

	for (const name of migrations) {
		// Migrations must run sequentially, in order.
		const sql = await readFile( // NOSONAR
			new URL("../../database/" + name, import.meta.url),
			"utf8",
		);

		await db.transaction(async (transaction) => { // NOSONAR
			await db.query(sql, { transaction });
		});

		console.log(`${name} applied successfully.`);
	}

	console.log("All database migrations completed.");
} catch (error) {
	console.error("Migration failed:", error.message);
	process.exitCode = 1;
} finally {
	await db.close();
}
