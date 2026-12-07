function fail(status, message) {
	throw Object.assign(new Error(message), { status });
}
export function productInput(b) {
	const p = {
		name: String(b.Name ?? "").trim(),
		sku: String(b.SKU ?? "").trim(),
		category: Number(b.CategoryId),
		brand: b.BrandId ? Number(b.BrandId) : null,
		price: Number(b.Price),
		stock: Number(b.Stock),
		description: String(b.Description ?? ""),
		image: b.ImageUrl || null,
	};
	if (
		!p.name ||
		p.name.length > 200 ||
		!p.sku ||
		p.sku.length > 80 ||
		!Number.isInteger(p.category) ||
		p.category < 1 ||
		(p.brand !== null && (!Number.isInteger(p.brand) || p.brand < 1)) ||
		b.Price == null ||
		!Number.isFinite(p.price) ||
		p.price < 0 ||
		p.price > 999999999999 ||
		!Number.isInteger(p.stock) ||
		p.stock < 0 ||
		p.stock > 2147483647 ||
		p.description.length > 20000 ||
		(p.image && (!/^https?:\/\//i.test(p.image) || p.image.length > 1000))
	)
		fail(400, "Invalid product fields");
	return p;
}
