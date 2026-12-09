import { db } from "./db.js";
export const query = async (sql, replacements, transaction) =>
	(await db.query(sql, { replacements: replacements ?? {}, transaction }))[0];
export const route = (fn) => (req, res, next) =>
	Promise.resolve(fn(req, res, next)).catch(next);
export function fail(status, message) {
	throw Object.assign(new Error(message), { status });
}
export { productInput } from "./validation.js";
