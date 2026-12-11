# PrismTech REST API Reference

## 1. Base URLs

Development: http://localhost:4000/api

Testing: http://localhost:4001/api

Local production preview proxy: http://localhost:4173/api

## 2. Request Format

Content-Type: application/json

Authenticated requests use:

Authorization: Bearer ACCESS_TOKEN

## 3. HTTP Status Codes

| Status | Meaning                            |
| ------ | ---------------------------------- |
| 200    | Successful request                 |
| 201    | Resource created                   |
| 400    | Invalid request                    |
| 401    | Missing or invalid authentication  |
| 403    | Insufficient permissions           |
| 404    | Resource not found or unavailable  |
| 409    | Resource or business-rule conflict |
| 500    | Internal server error              |

Specific endpoints may return additional status codes.

## 4. Health Check

| Method | Endpoint | Access |
| ------ | -------- | ------ |
| GET    | /health  | Public |

The health endpoint reports API and database availability.

## 5. Authentication

| Method | Endpoint       | Access               |
| ------ | -------------- | -------------------- |
| POST   | /auth/register | Public               |
| POST   | /auth/login    | Public               |
| POST   | /auth/refresh  | Refresh token        |
| POST   | /auth/logout   | Refresh token        |
| GET    | /auth/me       | Authenticated        |
| POST   | /auth/forgot   | Public               |
| POST   | /auth/reset    | Password reset token |

### Login request

```json
{
	"email": "qa.customer@example.com",
	"password": "YOUR_TEST_PASSWORD"
}
```

### Login response

```json
{
	"accessToken": "ACCESS_TOKEN",
	"refreshToken": "REFRESH_TOKEN",
	"user": {
		"Id": 1,
		"Name": "QA Customer",
		"Email": "qa.customer@example.com",
		"Role": "Customer"
	}
}
```

### Refresh request

```json
{
	"refreshToken": "REFRESH_TOKEN"
}
```

Token values shown here are placeholders.

## 6. Products

| Method | Endpoint       | Access                       |
| ------ | -------------- | ---------------------------- |
| GET    | /products      | Public                       |
| GET    | /products/:id  | Public                       |
| GET    | /products/mine | Administrator, Seller        |
| POST   | /products      | Administrator, Seller        |
| PUT    | /products/:id  | Administrator, Product Owner |
| DELETE | /products/:id  | Administrator, Product Owner |

### Product listing response

```json
{
	"rows": [],
	"total": 0,
	"page": 1
}
```

The public product listing supports pagination. Refer to the current product route implementation for the exact search, sorting and filtering parameter names.

### Product creation request example

```json
{
	"Name": "QA Wireless Mouse",
	"SKU": "QA-MOUSE-001",
	"CategoryId": 1,
	"BrandId": 1,
	"Price": 25.0,
	"Description": "Test product",
	"ImageUrl": ""
}
```

Category and brand identifiers must exist in the target database.

Product stock is managed through inventory operations.

## 7. Categories and Brands

| Method | Endpoint    | Access |
| ------ | ----------- | ------ |
| GET    | /categories | Public |
| GET    | /brands     | Public |

Category and brand management operations are administrator-only.

Verify the exact mutation methods and paths against the current taxonomy route declarations.

## 8. Shopping Cart

The shopping cart API supports authenticated cart retrieval, item management and checkout preparation.

Exact HTTP methods, request fields and item paths must follow the current cart route implementation.

## 9. Wishlist

The wishlist API supports authenticated wishlist retrieval and product membership management.

Wishlist operations are scoped to the authenticated user.

## 10. Addresses and Checkout

Authenticated users can manage delivery addresses and submit checkout requests.

The backend validates shopping data, stock availability and applicable business rules.

Refer to the current address and checkout route declarations for the exact request contracts.

## 11. Customer Orders

| Method | Endpoint           | Access                  |
| ------ | ------------------ | ----------------------- |
| GET    | /orders            | Authenticated           |
| GET    | /orders/:id        | Authorized order access |
| POST   | /orders/:id/cancel | Authorized order access |

Cancellation is subject to supported order status rules.

## 12. Administrator Orders

| Method | Endpoint                  | Access        |
| ------ | ------------------------- | ------------- |
| GET    | /orders/admin/dashboard   | Administrator |
| GET    | /orders/admin/all         | Administrator |
| PATCH  | /orders/admin/:id/status  | Administrator |
| PATCH  | /orders/admin/:id/payment | Administrator |

The order dashboard distinguishes order values, delivered values, recorded payments, collected cash-on-delivery amounts and pending amounts.

These metrics must not be treated as interchangeable revenue figures.

## 13. Inventory

| Method | Endpoint                              | Access        |
| ------ | ------------------------------------- | ------------- |
| GET    | /inventory/dashboard                  | Administrator |
| GET    | /inventory/products                   | Administrator |
| GET    | /inventory/history                    | Administrator |
| POST   | /inventory/stock-in                   | Administrator |
| POST   | /inventory/stock-out                  | Administrator |
| POST   | /inventory/adjustment                 | Administrator |
| PATCH  | /inventory/products/:id/minimum-stock | Administrator |

Inventory operations must preserve stock integrity and maintain appropriate transaction history.

## 14. Seller Dashboard

The Phase 4.1 seller dashboard uses GET /products/mine.

The frontend calculates catalog and stock indicators using the seller's authorized product list.

No dedicated seller analytics endpoint is introduced in Phase 4.1.

## 15. Error Response

A typical error response contains an error message.

```json
{
	"error": "Forbidden"
}
```

Internal database errors must not be exposed to ordinary API clients.

## 16. Postman Testing

Configure a private test environment with:

- base_url
- admin_token
- seller_a_token
- seller_b_token
- customer_token
- seller_a_id
- seller_b_id
- customer_id

Use http://localhost:4001/api as the test base URL.

Do not export populated passwords or authentication tokens into the repository.

## 17. API Contract Verification

This reference documents established Phase 4.1 API responsibilities and known endpoint paths.

The current backend route declarations remain authoritative. Unspecified request fields, query parameters and endpoint paths must be confirmed against the implementation before being documented as exact contracts.
