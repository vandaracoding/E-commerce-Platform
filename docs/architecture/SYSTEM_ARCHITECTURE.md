# PrismTech System Architecture

## 1. Introduction

PrismTech is a layered full-stack e-commerce application for electronics retail. Its architecture separates presentation, application logic, authorization and persistent data storage.

## 2. Architectural Objectives

- Maintainable and modular frontend components
- Centralized authentication and API communication
- Role-based application interfaces
- Secure backend authorization
- Consistent database integrity
- Isolated development and testing environments
- Incremental feature development

## 3. Architecture Layers

### Presentation Layer

React and Material UI provide responsive user interfaces for customers, sellers and administrators.

React Router manages navigation and protected routes.

### Application Communication Layer

A shared Axios client manages API requests, access-token attachment, error handling and eligible authentication retries.

### Application Layer

Express.js provides REST API endpoints for authentication, catalog management, shopping operations, order processing and inventory management.

### Security Layer

Authentication middleware validates JWT access tokens. Authorization middleware restricts operations according to role and product ownership.

### Data Access Layer

Sequelize and Tedious communicate with Microsoft SQL Server.

Parameterized queries are used to separate SQL statements from supplied values.

### Persistence Layer

SQL Server stores user accounts, product catalog records, carts, wishlists, orders, addresses, refresh tokens and inventory records.

## 4. Frontend Architecture

The frontend consists of three application experiences:

- Customer Storefront
- Seller Center
- Administrator Portal

Shared services include:

- Authentication context
- API service
- Global Material UI theme
- Protected route components
- Reusable user interface components
- Cart and wishlist providers

Pages are organized by business responsibility rather than placing all functionality inside the application entry point.

## 5. Backend Architecture

The backend separates responsibilities into route modules, middleware, database configuration, validation and testing.

A typical request follows this sequence:

1. Client submits an HTTP request.
2. Express receives the request.
3. Authentication and authorization are applied where required.
4. Input values are validated.
5. Business rules are evaluated.
6. SQL Server operations are executed.
7. The API returns a JSON response.

## 6. Database Architecture

The database is organized into logical business domains.

| Domain    | Responsibilities                             |
| --------- | -------------------------------------------- |
| Identity  | Users and authentication tokens              |
| Catalog   | Products, categories and brands              |
| Shopping  | Carts and wishlists                          |
| Customer  | Delivery addresses                           |
| Orders    | Order headers, items and payment information |
| Inventory | Stock balances and stock transaction history |

Refer to the database migration scripts for exact physical table definitions, foreign keys and constraints.

Database migrations are maintained separately from frontend components.

## 7. Environment Isolation

| Component | Development    | Testing         |
| --------- | -------------- | --------------- |
| Frontend  | localhost:5173 | localhost:4173  |
| Backend   | localhost:4000 | localhost:4001  |
| Database  | E_commerce     | E_commerce_Test |

Test operations must not modify development or production records.

The local preview server forwards relative API requests to the test backend.

## 8. Business Integrity

- Seller operations are restricted to owned products.
- Product stock changes are controlled through inventory operations.
- Order status changes must follow supported business rules.
- Cash-on-delivery payment recording follows the order delivery rules.
- Checkout must preserve stock and order consistency.
- Database constraints and transactions protect related records.

## 9. Error Handling

The frontend provides loading states, error messages, empty states and retry controls.

The backend returns appropriate HTTP status codes and avoids exposing internal database details to API clients.

## 10. Quality Assurance

Quality assurance includes unit testing, regression testing, integration testing, SQL integrity verification and manual responsive testing.

A centralized PowerShell test runner consolidates automated test stages and generates local QA reports.

## 11. Architecture Decisions

| Decision                | Rationale                                  |
| ----------------------- | ------------------------------------------ |
| Shared API service      | Reduce duplicated HTTP configuration       |
| Authentication context  | Centralize session management              |
| Separate portal layouts | Improve role-specific navigation           |
| Protected routes        | Improve access control and user experience |
| Modular pages           | Improve maintainability                    |
| Separate test database  | Reduce risk to development data            |
| PowerShell QA runner    | Simplify repeatable Windows testing        |

## 12. Future Improvements

- Route-based lazy loading
- JavaScript bundle optimization
- Continuous integration
- Expanded automated browser testing
- Advanced reporting and analytics
- Production deployment architecture
- Improved monitoring and observability

## 13. Architecture Status

This document describes the Phase 4.1 architecture. Advanced analytics and future Phase 4 features are not represented as completed functionality.
