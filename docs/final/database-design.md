# PrismTech — Database Design

## 1. Database Information

- Database management system: Microsoft SQL Server 2022
- Application database: E_commerce
- Testing database: E_commerce_Test
- Database model: Relational database

## 2. Database Objectives

The database supports user management, product management, shopping cart operations, order processing, inventory management and administrative analytics.

## 3. Database Integrity

The database design uses primary keys, foreign keys, appropriate data types, constraints and transactional operations to maintain business data integrity.

## 4. Entity Relationship Diagram

![PrismTech ER Diagram](ER-Diagram.png)

The diagram illustrates the actual application tables and their relationships.

## 5. Database Schema

The complete database schema is available in database-schema.sql.

## 6. Database Backup

The demonstration database is distributed separately as E_commerce.bak.

Backup integrity should be verified before submission.

## 7. Database Testing

The dedicated E_commerce_Test database is used for database-changing integration tests.

Database integrity verification includes constraint checks, relationship checks and physical database consistency checks.

## 8. Database Security

Database credentials are configured through private backend environment variables.

The database must not be directly accessible from the frontend application.

## 9. Future Improvements

Potential future improvements include advanced indexing strategies, additional audit logging, historical reporting structures and advanced database performance monitoring.
