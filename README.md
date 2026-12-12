# PrismTech — E-commerce Platform

![Version](https://img.shields.io/badge/version-4.0.0-blue)
![Frontend](https://img.shields.io/badge/frontend-React-61DAFB)
![Backend](https://img.shields.io/badge/backend-Node.js-339933)
![Database](https://img.shields.io/badge/database-SQL_Server-CC2927)

## 1. Project Overview

PrismTech is a full-stack e-commerce platform developed as a final academic graduation project. The application provides an online shopping environment for electronic products and supports customer, seller and administrator operations.

The system integrates web development, relational database management, authentication, authorization, transaction processing and business analytics.

## 2. Project Objectives

- Provide an accessible online shopping platform.
- Manage products, categories and inventory.
- Support shopping cart, checkout and order processing.
- Implement authentication and role-based access control.
- Provide administrative monitoring and business analytics.
- Maintain consistent and reliable business data.

## 3. Functional Scope

### Customer

- Account registration and authentication
- Product browsing and searching
- Product details
- Shopping cart management
- Checkout and order placement
- Order history

### Seller

- Seller authentication
- Product management
- Inventory monitoring
- Seller order management

### Administrator

- User management
- Product and category management
- Order management
- Inventory monitoring
- Business dashboard
- Financial and operational KPI cards
- Sales and order analytics
- Customer and inventory analytics
- Product and category performance analytics

## 4. Technology Stack

| Layer           | Technology                |
| --------------- | ------------------------- |
| Frontend        | React, Vite, JavaScript   |
| UI framework    | Material UI               |
| Visualization   | Recharts                  |
| HTTP client     | Axios                     |
| Backend         | Node.js, Express.js       |
| ORM             | Sequelize                 |
| Database        | Microsoft SQL Server 2022 |
| Authentication  | JSON Web Token            |
| Authorization   | Role-based access control |
| Version control | Git and GitHub            |

## 5. System Architecture

The application uses a three-tier architecture:

Presentation Layer → Application Layer → Database Layer.

The React frontend communicates with the Express REST API. The backend implements authentication, authorization and business logic and communicates with SQL Server through Sequelize.

## 6. Installation

### Prerequisites

- Node.js 22
- npm
- SQL Server 2022
- SQL Server Management Studio
- Git

### Clone the repository

```bash
git clone https://github.com/vandaracoding/E-commerce-Platform.git
cd E-commerce-Platform
git switch develop
```

### Backend setup

```bash
cd backend
npm ci
```

Configure the backend environment variables using the supplied environment template.

Restore the demonstration database using the database restoration guide.

```bash
npm start
```

Backend development address:

http://localhost:4000

### Frontend setup

Open a separate terminal.

```bash
cd frontend
npm ci
npm run dev
```

Frontend development address:

http://localhost:5173

## 7. Production Build

```bash
cd frontend
npm run build
npm run preview
```

The Vite preview server is intended for local build verification, not public production hosting.

## 8. Testing

The project includes functional verification, database integrity checks, authentication and authorization tests, dashboard regression tests and production build verification.

Refer to the actual test results in the Phase 4 documentation.

Database-changing integration tests must use the dedicated test database.

## 9. Documentation

- [Installation Guide](docs/final/installation-guide.md)
- [User Guide](docs/final/user-guide.md)
- [System Architecture](docs/final/system-architecture.md)
- [Database Design](docs/final/database-design.md)
- [Database Schema](docs/final/database-schema.sql)
- [Database Backup](docs/final/database-backup.sql)
- [Database Restoration](docs/final/database-restore.sql)
- [API Documentation](docs/final/openapi.json)

## 10. Security

- Password hashing
- JWT authentication
- Role-based authorization
- Backend input validation
- Database constraints
- Transaction-based business operations
- Environment-based configuration

Private credentials, environment files and database backups must not be committed to Git.

## 11. Future Enhancements

- Advanced sales forecasting
- Advanced financial reporting
- Detailed seller analytics
- Customer purchasing behavior analysis
- Advanced report export
- Additional payment integrations

## 12. Project Information

- Project name: PrismTech E-commerce Platform
- Developer: Hak Vandara
- Target version: 4.0.0
- Project type: Final Academic Graduation Project
- GitHub: https://github.com/vandaracoding/E-commerce-Platform

## 13. Acknowledgements

This project was developed to demonstrate practical knowledge of full-stack software development, database management, software engineering and business information systems.
