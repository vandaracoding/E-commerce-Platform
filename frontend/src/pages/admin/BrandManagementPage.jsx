import React from "react";

import TaxonomyManager from "../../components/admin/TaxonomyManager.jsx";

export default function BrandManagementPage() {
	return (
		<TaxonomyManager
			key="brands"
			resource="brands"
			title="Brands"
			singular="Brand"
			subtitle="Manage product manufacturers and brands."
		/>
	);
}
