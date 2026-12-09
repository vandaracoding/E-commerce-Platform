# PrismTech — REST API Reference

## Base URLs

Development:

http://localhost:4000/api

Testing:

http://localhost:4001/api

## Authentication

Protected endpoints require a valid JWT access token.

Authorization: Bearer ACCESS_TOKEN

## API Modules

| Module         | Base Path      |
| -------------- | -------------- |
| Authentication | /api/auth      |
| Products       | /api/products  |
| Shopping cart  | /api/cart      |
| Wishlist       | /api/wishlist  |
| Checkout       | /api/checkout  |
| Orders         | /api/orders    |
| Inventory      | /api/inventory |

## Common HTTP Status Codes

| Status | Description                        |
| ------ | ---------------------------------- |
| 200    | Successful request                 |
| 201    | Resource created                   |
| 400    | Invalid request                    |
| 401    | Authentication required            |
| 403    | Access forbidden                   |
| 404    | Resource not found                 |
| 409    | Business rule or database conflict |
| 500    | Internal server error              |

## Endpoint Documentation

For each endpoint, document:

- HTTP method
- Endpoint URL
- Required user role
- Request parameters
- Request body
- Expected response
- Possible errors

Endpoint paths and request schemas must be verified against the current backend route files.

## Security

- Never include actual JWT tokens in documentation.
- Never include database passwords.
- Validate user authorization and resource ownership.
- Use the separate testing environment for integration tests.
