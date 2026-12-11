# Authentication and Authorization

## 1. Overview

PrismTech uses JWT-based authentication and role-based access control.

Authentication identifies the user. Authorization determines which resources and operations the user may access.

## 2. Supported Roles

- Administrator
- Seller
- Customer

## 3. Permission Matrix

| Operation                            | Administrator | Seller              | Customer |
| ------------------------------------ | ------------- | ------------------- | -------- |
| Browse public products               | Yes           | Yes                 | Yes      |
| Access authenticated shopping routes | Yes           | Yes                 | Yes      |
| Manage products                      | Yes           | Owned products only | No       |
| Manage categories and brands         | Yes           | No                  | No       |
| Access Administrator Portal          | Yes           | No                  | No       |
| Access Seller Center                 | No            | Yes                 | No       |
| Manage inventory                     | Yes           | No                  | No       |
| Manage administrative orders         | Yes           | No                  | No       |

Backend authorization is the authoritative security boundary.

## 4. Login Process

The user submits an email address and password to the authentication endpoint.

The backend verifies the credentials and account status.

Successful authentication returns an access token, refresh token and user information.

The frontend stores the active session in AuthContext and attaches the access token to authorized requests.

## 5. Token Lifecycle

The baseline implementation uses short-lived JWT access tokens and longer-lived refresh tokens.

Refresh tokens are stored in hashed form on the backend and rotated during successful refresh operations.

The frontend coordinates concurrent refresh requests through its shared authentication context.

Token lifetime configuration should be verified against the current backend configuration.

## 6. Session Management

The current frontend uses in-memory authentication state.

Refreshing the browser may require the user to sign in again.

Logout clears the frontend session and attempts to revoke the refresh token.

Previously issued access tokens may remain valid until expiration.

## 7. Protected Routes

ProtectedRoute verifies authentication and allowed roles.

Unauthenticated users are directed to the login page.

Authenticated users without the required role are directed to the access-denied page.

Frontend route protection does not replace backend authorization.

## 8. Product Ownership

Seller product operations are restricted using the authenticated seller identity.

The backend must not trust a seller identifier supplied by the client as proof of ownership.

Administrators can perform authorized catalog management operations across sellers.

## 9. Inventory Security

Direct product stock modifications are restricted.

Authorized inventory operations maintain stock balances and transaction history.

Sellers can view stock information for their products but cannot execute administrator-only stock operations.

## 10. Security Testing

Security regression tests include:

- Invalid credentials
- Missing authentication tokens
- Invalid JWT access tokens
- Correct role assignment
- Customer access restrictions
- Seller ownership isolation
- Administrator-only API restrictions
- Refresh-token rotation

## 11. Credential Management

Never commit:

- Database passwords
- JWT secrets
- SMTP credentials
- QA account passwords
- Access tokens
- Refresh tokens
- Private environment files

Review test logs and exported Postman environments before sharing them.

## 12. Production Security Requirements

Production deployment requires HTTPS, protected environment secrets, secure database permissions, appropriate CORS configuration, monitoring and security review.

These requirements must not be considered verified solely because local regression tests passed.
