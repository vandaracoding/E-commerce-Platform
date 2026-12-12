# PrismTech — System Architecture

## 1. Architecture Overview

PrismTech follows a three-tier architecture consisting
of presentation, application and database layers.

## 2. Architecture Diagram

```mermaid
flowchart TD
    C[Customer] --> FE
    S[Seller] --> FE
    A[Administrator] --> FE

    subgraph Presentation Layer
        FE[React and Vite]
        FE --> UI[Material UI]
        FE --> CH[Recharts]
        FE --> AX[Axios API Service]
    end

    AX <-->|REST API and JSON| API

    subgraph Application Layer
        API[Express API]
        API --> AUTH[JWT and RBAC]
        AUTH --> CTRL[Controllers]
        CTRL --> BL[Business Logic]
        BL --> ORM[Sequelize ORM]
    end

    subgraph Database Layer
        DB[(E_commerce)]
        TEST[(E_commerce_Test)]
    end

    ORM <-->|Application Configuration| DB
    ORM <-->|Test Configuration| TEST
```

## 3. Presentation Layer

React provides the user interface.

Material UI provides responsive interface components.

Recharts provides business data visualization.

Axios manages communication with the backend API.

## 4. Application Layer

Node.js and Express provide the backend REST API.

Authentication and authorization protect application
resources.

Business logic manages products, orders, inventory
and reporting operations.

Sequelize provides relational database access.

## 5. Database Layer

Microsoft SQL Server stores application data.

The testing database is separated from the
application database.

## 6. Security Architecture

- Password hashing
- JWT authentication
- Role-based access control
- Backend input validation
- Database constraints
- Private environment configuration

## 7. Local Deployment

Frontend development: port 5173.

Backend application: port 4000.

Frontend production preview: port 4173.

Backend testing: port 4001, where configured.
