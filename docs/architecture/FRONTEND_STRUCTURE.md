# Frontend Architecture and Folder Structure

## 1. Overview

The PrismTech frontend uses React, Vite, Material UI and React Router.

Phase 4.1 reorganizes the application into shared infrastructure, layouts, pages, services and reusable components.

## 2. Folder Responsibilities

| Folder     | Responsibility                             |
| ---------- | ------------------------------------------ |
| app        | Centralized application routing            |
| components | Reusable interface and commerce components |
| constants  | Roles, navigation and shared constants     |
| contexts   | Shared application state                   |
| hooks      | Reusable React hooks                       |
| layouts    | Role-specific application layouts          |
| pages      | Route-level business pages                 |
| services   | API communication and service functions    |
| theme      | Global Material UI configuration           |

The exact frontend source tree is available in FRONTEND_TREE.txt.

## 3. Application Entry Point

main.jsx initializes the React application and its shared providers.

Business-specific page implementations should remain in their dedicated modules rather than being added to the entry point.

## 4. Routing

app/routes.jsx defines public, guest-only, authenticated and role-restricted routes.

ProtectedRoute prevents unauthorized navigation.

GuestRoute handles access to guest authentication pages.

## 5. Authentication

contexts/AuthContext.jsx centralizes login, logout, session state and refresh-token handling.

hooks/useAuth.js provides reusable access to authentication state.

services/authService.js contains authentication API operations.

## 6. Shared API Service

services/api.js configures Axios, the API base URL, authorization headers, request retries and normalized API error handling.

Components should reuse this service instead of creating independent Axios instances without a specific reason.

## 7. Layouts

### Administrator Layout

Provides administrator navigation, sidebar, header, breadcrumbs and content area.

### Seller Layout

Provides seller-specific navigation and access to the seller dashboard and product management.

### Customer Storefront

Provides responsive navigation, product browsing, hero content, category browsing, filters, product cards and footer content.

## 8. Page Modularization

Route-level pages are separated according to their business responsibilities.

These responsibilities include:

- Authentication
- Product browsing
- Product details
- Product management
- Category and brand management
- Shopping cart
- Wishlist
- Checkout
- Order management
- Inventory management

Shared business components should be reused across portals where permissions and behavior are compatible.

## 9. Component Design Standards

- Use PascalCase for React component names.
- Use camelCase for functions and hooks.
- Keep API requests inside shared services where practical.
- Separate page composition from reusable UI components.
- Provide loading, error and empty states.
- Avoid duplicated business rules.
- Preserve backend authorization checks.
- Use responsive Material UI layout properties.
- Maintain consistent theme colors and spacing.

## 10. Performance

The production build is generated using Vite.

A bundle-size warning was observed during Phase 4.1 testing. The build completed successfully.

Future optimization should evaluate route-based lazy loading and dependency chunking without introducing unnecessary architectural changes during regression testing.

## 11. Verification

Frontend changes require:

- Successful production build
- Public API verification
- Protected route verification
- Administrator workflow testing
- Seller workflow testing
- Customer workflow testing
- Responsive layout testing
- Production preview verification
