import React from "react";

import TaxonomyManager from "../../components/admin/TaxonomyManager.jsx";

export default function CategoryManagementPage() {
	return (
		<TaxonomyManager
			key="categories"
			resource="categories"
			title="Categories"
			singular="Category"
			subtitle="Manage product categories used throughout PrismTech."
		/>
	);
}
