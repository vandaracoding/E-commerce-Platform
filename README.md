# ◈ PrismTech — E-commerce Platform

**Version:** 3.0.0  
**Development Phase:** Phase 3 — Commerce and Inventory Management

PrismTech is a full-stack electronics e-commerce platform designed to support online product browsing, customer shopping, order processing, payment management and inventory control.

## Features

### Customer

- Account registration and authentication
- Product browsing and searching
- Product filtering by category, brand and price
- Wishlist management
- Shopping cart management
- Shipping address management
- Checkout and order placement
- Cash on delivery and simulated payments
- Order history and status tracking

### Seller

- Product creation and management
- Product ownership protection
- Role-based authorization

### Administrator

- Product catalog management
- Order management
- Order status updates
- Order cancellation
- Inventory dashboard
- Stock-in and stock-out operations
- Inventory adjustments
- Minimum stock monitoring
- Inventory transaction history

## Technology Stack

| Layer                 | Technology               |
| --------------------- | ------------------------ |
| Frontend              | React, Vite, Material UI |
| Backend               | Node.js, Express         |
| Database              | Microsoft SQL Server     |
| Database connectivity | Sequelize, Tedious       |
| Authentication        | JWT, bcryptjs            |
| API testing           | Postman                  |
| Automated testing     | Node.js Test Runner      |
| Version control       | Git and GitHub           |

## Project Structure

- `backend/` — REST API and business logic
- `frontend/` — React application
- `database/` — SQL Server migrations and database scripts
- `docs/` — Project documentation and testing records

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/vandaracoding/E-commerce-Platform.git
cd E-commerce-Platform
```

### 2. Install backend dependencies

```bash
cd backend
npm ci
```

Configure the backend environment variables using the project's environment example file. Create the required SQL Server database.

### 3. Run database migrations

```bash
npm run migrate
```

### 4. Start the backend

```bash
npm start
```

### 5. Install frontend dependencies

Open another terminal:

```bash
cd frontend
npm ci
npm run dev
```

## Local Application URLs

| Service            | Default URL               |
| ------------------ | ------------------------- |
| Frontend           | http://localhost:5173     |
| Backend API        | http://localhost:4000/api |
| Testing API        | http://localhost:4001/api |
| Production preview | http://localhost:4173     |

## Testing

The project uses a separate SQL Server testing database named `E_commerce_Test`.

Backend testing:

```bash
npm test
npm run test:integration
```

Frontend verification:

```bash
npm run build
npm run preview
```

Refer to `docs/testing/TEST_RESULTS.md` for actual test execution results and known defects.

## Security

- Password hashing using bcryptjs
- JWT authentication
- Role-based authorization
- Product and order ownership validation
- Inventory transaction validation
- Database constraints and transaction management
- Environment-based credential configuration

Never commit database credentials, authentication secrets or private environment files.

## Development Roadmap

| Phase   | Description                           |
| ------- | ------------------------------------- |
| Phase 1 | Project foundation and database setup |
| Phase 2 | Authentication and product management |
| Phase 3 | Commerce, orders and inventory        |
| Phase 4 | Advanced features and analytics       |
| Phase 5 | Final deployment and delivery         |

## Known Limitations

- Payment processing uses cash on delivery and simulated payment methods.
- Live payment gateway integration is outside the current release scope.
- Actual test coverage and release readiness are documented separately.

## Repository

https://github.com/vandaracoding/E-commerce-Platform
