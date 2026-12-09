## [3.0.0] — Commerce and Inventory Management

### Added

- Shopping cart management with quantity validation.
- Wishlist management and duplicate item prevention.
- Customer shipping address management.
- Checkout and order placement.
- Cash on delivery and simulated payment processing.
- Customer order history and order details.
- Administrator order management.
- Order status history and lifecycle management.
- Inventory dashboard and stock monitoring.
- Stock-in, stock-out and inventory adjustment operations.
- Inventory transaction history.
- Minimum stock thresholds.
- Automated API integration testing.
- SQL Server database integrity verification.
- Frontend production preview script.
- Separate testing environment configuration.

### Changed

- Product creation initializes stock to zero.
- Product editing no longer directly overwrites inventory balances.
- Inventory changes are managed through dedicated business operations.
- Order processing integrates with inventory management.
- Order cancellation restores previously deducted inventory.
- Backend and frontend package versions updated to 3.0.0.

### Security

- Role-based authorization for administrative operations.
- Ownership validation for customer and seller resources.
- Stock validation during shopping and checkout.
- Protection against invalid inventory movements.
- Separation of development and testing environments.

### Testing

- Authentication and authorization testing.
- Product, cart and wishlist testing.
- Checkout and order management testing.
- Inventory reconciliation testing.
- Concurrency testing scenarios.
- Frontend production build verification.

Actual execution results are maintained in `docs/testing/TEST_RESULTS.md`.

### Known Limitations

- External payment gateway integration is not included.
- Advanced analytics and dashboard enhancements are planned for Phase 4.
- Release approval is subject to completion of critical QA requirements.
