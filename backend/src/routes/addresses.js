import { Router } from "express";
import { QueryTypes } from "sequelize";
import { db } from "../db.js";
import { route, fail } from "../utils.js";
import { requireUser } from "./auth.js";

export const addresses = Router();

addresses.use(requireUser);

const select = (sql, replacements = {}) =>
	db.query(sql, {
		replacements,
		type: QueryTypes.SELECT,
	});

function positiveId(value) {
	const id = Number(value);

	if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
		fail(400, "Invalid address ID");
	}

	return id;
}

function text(value, name, max, required = true) {
	if (value == null && !required) {
		return null;
	}

	if (typeof value !== "string") {
		fail(400, `Invalid ${name}`);
	}

	const result = value.trim();

	if ((required && !result) || result.length > max) {
		fail(400, `Invalid ${name}`);
	}

	return result || null;
}

function validateAddress(body = {}) {
	return {
		recipientName: text(body.recipientName, "recipient name", 150),

		phone: text(body.phone, "phone number", 30),

		addressLine: text(body.addressLine, "address", 500),

		district: text(body.district, "district", 100, false),

		province: text(body.province, "province", 100),

		country: text(body.country ?? "Cambodia", "country", 100),
	};
}

// GET /api/addresses
addresses.get(
	"/",
	route(async (req, res) => {
		const items = await select(
			`SELECT *
             FROM dbo.CustomerAddresses
             WHERE UserId = :userId
             ORDER BY Id DESC`,
			{
				userId: req.user.Id,
			},
		);

		res.json(items);
	}),
);

// POST /api/addresses
addresses.post(
	"/",
	route(async (req, res) => {
		const values = validateAddress(req.body);

		const [created] = await select(
			`INSERT INTO dbo.CustomerAddresses (
                UserId,
                RecipientName,
                Phone,
                AddressLine,
                District,
                Province,
                Country
             )
             OUTPUT inserted.*
             VALUES (
                :userId,
                :recipientName,
                :phone,
                :addressLine,
                :district,
                :province,
                :country
             )`,
			{
				...values,
				userId: req.user.Id,
			},
		);

		res.status(201).json(created);
	}),
);

// PUT /api/addresses/:id
addresses.put(
	"/:id",
	route(async (req, res) => {
		const id = positiveId(req.params.id);
		const values = validateAddress(req.body);

		const [updated] = await select(
			`UPDATE dbo.CustomerAddresses
             SET RecipientName = :recipientName,
                 Phone = :phone,
                 AddressLine = :addressLine,
                 District = :district,
                 Province = :province,
                 Country = :country
             OUTPUT inserted.*
             WHERE Id = :id
               AND UserId = :userId`,
			{
				...values,
				id,
				userId: req.user.Id,
			},
		);

		if (!updated) {
			fail(404, "Address not found");
		}

		res.json(updated);
	}),
);

// DELETE /api/addresses/:id
addresses.delete(
	"/:id",
	route(async (req, res) => {
		const id = positiveId(req.params.id);

		const deleted = await select(
			`DELETE FROM dbo.CustomerAddresses
             OUTPUT deleted.Id
             WHERE Id = :id
               AND UserId = :userId`,
			{
				id,
				userId: req.user.Id,
			},
		);

		if (!deleted.length) {
			fail(404, "Address not found");
		}

		res.json({
			message: "Address removed successfully",
		});
	}),
);
