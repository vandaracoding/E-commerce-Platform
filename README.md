# PrismTech — E-Commerce Platform

PrismTech is a full-stack electronics e-commerce platform designed to support customers, sellers and administrators through dedicated role-based interfaces.

The platform provides product browsing, shopping carts, wishlists, order processing, inventory management and secure account authentication.

## Project Status

- Stable release baseline: v3.0.0
- Development phase: Phase 4
- Current milestone: Phase 4.1 — Frontend Architecture and UI Modernization
- Phase 4.1.1–4.1.9: Completed and locally tested by the developer
- Phase 4.1.10: Documentation and Git preparation
- Target future release: v4.0.0

## Main Features

### Customer

- Responsive electronics storefront
- Product searching, filtering and category browsing
- Product detail pages
- Account registration and authentication
- Password recovery
- Shopping cart
- Wishlist
- Checkout and address management
- Cash-on-delivery ordering
- Order history and order details
- Order cancellation subject to business rules

### Seller

- Dedicated responsive Seller Center
- Product catalog dashboard
- Create, edit and deactivate owned products
- Product ownership enforcement
- Stock availability overview
- Low-stock and out-of-stock indicators

### Administrator

- Dedicated responsive Administrator Portal
- Product management
- Category and brand management
- Order management
- Order and payment status management
- Inventory dashboard
- Stock-in, stock-out and stock adjustment operations
- Minimum stock threshold management
- Inventory transaction history

## Technology Stack

| Layer           | Technology                               |
| --------------- | ---------------------------------------- |
| Frontend        | React, Vite, JavaScript                  |
| User interface  | Material UI                              |
| Routing         | React Router                             |
| HTTP client     | Axios                                    |
| Backend         | Node.js, Express.js                      |
| Database access | Sequelize, Tedious                       |
| Database        | Microsoft SQL Server 2022                |
| Authentication  | JWT access tokens and refresh tokens     |
| Testing         | Node.js Test Runner, Postman, PowerShell |
| Version control | Git and GitHub                           |

## System Architecture

PrismTech follows a layered client-server architecture.

The React frontend communicates with an Express REST API. The backend validates authentication, permissions and business rules before accessing SQL Server.

The frontend contains three primary experiences:

- Customer Storefront
- Seller Center
- Administrator Portal

All three experiences share the application theme, API client and authentication context.

## Project Structure

- backend/ — Express API, database access, authentication and automated tests
- frontend/ — React application and user interfaces
- database/ — SQL Server migration, seed and integrity scripts
- docs/ — Architecture, API and testing documentation
- documentation/ — Existing project documentation
- scripts/ — Development and QA automation
- reports/testing/ — Locally generated test reports

## Prerequisites

- Node.js 22 or compatible version
- npm
- Microsoft SQL Server 2022
- SQL Server Management Studio
- Git
- Visual Studio Code
- PowerShell
- Postman for manual API testing

## Installation

Clone the repository:

`git clone https://github.com/vandaracoding/E-commerce-Platform.git`

Navigate into the project:

`cd E-commerce-Platform`

Install backend dependencies:

`cd backend`

`npm ci`

Install frontend dependencies:

`cd ../frontend`

`npm ci`

If a package lock file is unavailable, use npm install and review the generated lock file.

## Database Configuration

Create separate databases for development and testing.

| Environment | Database        |
| ----------- | --------------- |
| Development | E_commerce      |
| Testing     | E_commerce_Test |

Configure the backend environment files using the project's environment examples and configuration module.

Never commit database passwords, JWT secrets, SMTP credentials or QA account passwords.

Run the database migrations from the backend directory:

`npm run migrate`

For the isolated test database:

`npm run migrate:test`

Database seed scripts must be executed separately when required. Review the existing seed scripts before running them.

## Environment Configuration

### Backend development

- NODE_ENV=development
- PORT=4000
- DB_NAME=E_commerce

### Backend testing

- NODE_ENV=test
- PORT=4001
- DB_NAME=E_commerce_Test
- TEST_BASE_URL=http://localhost:4001/api

Configure the remaining database, JWT, SMTP and QA variables according to the backend configuration.

### Frontend

- VITE_API_URL=/api

The frontend uses a relative API path to support environment-specific Vite proxy configuration.

## Running the Application

### Development backend

From the backend directory:

`npm run dev`

API address: http://localhost:4000/api

### Development frontend

From the frontend directory:

`npm run dev`

Application address: http://localhost:5173

### Test backend

From the backend directory:

`npm run start:test`

Test API address: http://localhost:4001/api

### Production build and local preview

From the frontend directory:

`npm run build`

`npm run preview -- --port 4173 --strictPort`

Preview address: http://localhost:4173

The local preview proxy connects to the test backend on port 4001. Vite preview is intended for local verification, not production hosting.

## Application Routes

### Public routes

- / — Customer storefront
- /products/:id — Product details
- /login — Sign in
- /register — Account registration
- /forgot — Password recovery
- /reset — Password reset

### Authenticated routes

- /cart
- /wishlist
- /checkout
- /orders
- /orders/:id

### Administrator routes

- /admin/dashboard
- /admin/products
- /admin/orders
- /admin/inventory

### Seller routes

- /seller/dashboard
- /seller/products

Unauthorized access is handled through the application's access-denied page.

## Authentication and Security

PrismTech uses JWT-based authentication with refresh-token rotation.

Frontend authentication is centralized through AuthContext and a shared Axios API service.

Protected routes restrict access based on user roles. Backend middleware independently enforces authentication and authorization.

Seller product ownership is validated by the backend.

Stock changes are handled through authorized inventory operations instead of direct product stock updates.

Access and refresh tokens must not be exposed in logs or committed to Git.

## Automated Quality Assurance

The project includes:

- Backend unit tests
- Regression API tests
- Commerce integration tests
- QA account authentication diagnostics
- SQL Server integrity checks
- Frontend production build verification
- Production preview API verification
- Manual responsive and role-based UI testing

Start the test backend and frontend preview before running the centralized QA script.

From the project root:

`.\scripts\run-tests.ps1`

To skip commerce integration:

`.\scripts\run-tests.ps1 -SkipIntegration`

To skip production preview verification:

`.\scripts\run-tests.ps1 -SkipPreview`

QA reports are generated in reports/testing/.

Automated test runner exit codes:

- 0 — All executed stages passed with no skipped stages
- 1 — One or more failures
- 2 — Testing incomplete due to skipped stages

Commerce integration tests may create or modify test data. Never run them against a production database.

## Documentation

- [System Architecture](docs/architecture/SYSTEM_ARCHITECTURE.md)
- [Frontend Structure](docs/architecture/FRONTEND_STRUCTURE.md)
- [Authentication and Security](docs/architecture/AUTHENTICATION_SECURITY.md)
- [REST API Reference](docs/api/API_REFERENCE.md)
- [Test Results](docs/testing/TEST_RESULTS.md)
- [Phase 4.1 Regression Testing](docs/testing/PHASE_4_1_REGRESSION.md)
- [Phase 4.1 Summary](docs/releases/PHASE_4_1_SUMMARY.md)
- [Changelog](CHANGELOG.md)

## Git Workflow

- main — Stable releases
- develop — Integration branch
- feature/phase-4 — Phase 4 development

Changes must be reviewed and tested before integration.

Pushes, merges and releases require project-owner approval.

## Development Roadmap

- Phase 4.1 — Architecture and UI modernization
- Phase 4.2 — Advanced Administrator Dashboard
- Phase 4.3 — Sales Analytics
- Phase 4.4 — Customer Analytics
- Phase 4.5 — Inventory Analytics
- Phase 4.6 — Seller Features and Analytics
- Phase 4.7 — Promotions and Reviews
- Phase 4.8 — Reporting and Data Export
- Phase 4.9 — Integration Testing and Quality Assurance
- Phase 4.10 — Release v4.0.0

## Known Limitations

- Local preview requires the test backend to be running.
- The frontend currently uses in-memory authentication sessions.
- Seller order management and advanced analytics are planned for later milestones.
- JavaScript bundle size optimization is a future performance improvement.
- Automated API tests do not replace manual browser and responsive testing.

## Repository

https://github.com/vandaracoding/E-commerce-Platform

## Author

Vandara — PrismTech Project Developer
