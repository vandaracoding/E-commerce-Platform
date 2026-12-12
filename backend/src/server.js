import express from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { db } from "./db.js";
import { auth, requireUser, roles } from "./routes/auth.js";
import { products } from "./routes/products.js";
import { query, route, fail } from "./utils.js";
import { cart } from "./routes/cart.js";
import { wishlist } from "./routes/wishlist.js";
import { addresses } from "./routes/addresses.js";
import { checkout } from "./routes/checkout.js";
import { orders } from "./routes/orders.js";
import { inventory } from "./routes/inventory.js";
import { adminDashboard } from "./routes/adminDashboard.js";

if (
	(process.env.JWT_SECRET || "").length < 32 ||
	process.env.JWT_SECRET.startsWith("replace-with-")
)
	throw new Error(
		"Set JWT_SECRET to a random secret of at least 32 characters",
	);
const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "100kb" }));
app.get("/api/health", async (req, res) => {
	try {
		await db.authenticate();
		res.json({ database: "connected" });
	} catch {
		res.status(503).json({ database: "unavailable" });
	}
});
app.use("/api/auth", rateLimit({ windowMs: 60000, limit: 30 }), auth);
app.use("/api/products", products);
app.use("/api/cart", cart);
app.use("/api/wishlist", wishlist);
app.use("/api/addresses", addresses);
app.use("/api/checkout", checkout);
app.use("/api/orders", orders);
app.use("/api/inventory", inventory);
// Phase 4.2.3
app.use("/api/admin/dashboard", adminDashboard);

for (const [path, table] of [
	["categories", "Categories"],
	["brands", "Brands"],
]) {
	app.get(
		"/api/" + path,
		route(async (req, res) =>
			res.json(await query(`SELECT Id,Name FROM dbo.${table} ORDER BY Name`)),
		),
	);
	app.post(
		"/api/" + path,
		requireUser,
		roles("Administrator"),
		route(async (req, res) => {
			const name = String(req.body.name || "").trim();
			if (!name || name.length > 100) fail(400, "Invalid name");
			res
				.status(201)
				.json(
					(
						await query(
							`INSERT dbo.${table}(Name) OUTPUT inserted.Id VALUES (:name)`,
							{ name },
						)
					)[0],
				);
		}),
	);
	app.put(
		"/api/" + path + "/:id",
		requireUser,
		roles("Administrator"),
		route(async (req, res) => {
			const name = String(req.body.name || "").trim();
			if (!name || name.length > 100) fail(400, "Invalid name");
			const r = await query(
				`UPDATE dbo.${table} SET Name=:name OUTPUT inserted.Id WHERE Id=:id`,
				{ name, id: req.params.id },
			);
			if (!r.length) fail(404, "Not found");
			res.json(r[0]);
		}),
	);
	app.delete(
		"/api/" + path + "/:id",
		requireUser,
		roles("Administrator"),
		route(async (req, res) => {
			const r = await query(
				`DELETE dbo.${table} OUTPUT deleted.Id WHERE Id=:id`,
				{ id: req.params.id },
			);
			if (!r.length) fail(404, "Not found");
			res.sendStatus(204);
		}),
	);
}
app.use((req, res) => res.status(404).json({ error: "Not found" }));

app.use((err, req, res, next) => {
	console.error("========== API ERROR ==========");
	console.error("URL:", req.originalUrl);
	console.error("Method:", req.method);
	console.error("Error:", err.message);
	console.error("SQL Error:", err.original?.message);
	console.error("SQL Error Number:", err.original?.number);
	console.error("===============================");

	const conflict = [2601, 2627, 547].includes(err.original?.number);

	let status = 500;
	let message = "Request failed";
	if (err.status) {
		status = err.status;
		message = err.message;
	} else if (conflict) {
		status = 409;
		message = "Duplicate value or related records exist";
	}

	res.status(status).json({ error: message });
});

const PORT = process.env.PORT || 4000;

try {
	await db.authenticate();

	console.log("SQL Server connected successfully.");

	app.listen(PORT, () => {
		console.log(`Server running on http://localhost:${PORT}`);
		console.log(`API: http://localhost:${PORT}/api`);
	});
} catch (error) {
	console.error("Database connection failed:");
	console.error(error.message);
	process.exit(1);
}
