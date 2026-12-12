# PrismTech — Installation and Configuration Guide

## 1. System Requirements

| Software            | Requirement                    |
| ------------------- | ------------------------------ |
| Operating system    | Windows 10 or Windows 11       |
| Node.js             | Version 22                     |
| Database            | SQL Server 2022                |
| Database management | SQL Server Management Studio   |
| Version control     | Git                            |
| Browser             | Chrome, Edge or Firefox        |
| Code editor         | Visual Studio Code recommended |

## 2. Obtain the Source Code

Download the submitted source code or clone the GitHub repository.

```powershell
git clone https://github.com/vandaracoding/E-commerce-Platform.git
cd E-commerce-Platform
git switch develop
```

## 3. Database Installation

1. Open SQL Server Management Studio.
2. Connect to the local SQL Server instance.
3. Restore the supplied E_commerce.bak file.
4. Set the database name to E_commerce.
5. Verify that the database is online.
6. Configure a database login with the necessary application permissions.

Refer to database-restore.sql for additional restoration instructions.

## 4. Backend Configuration

Open the backend directory.

```powershell
cd backend
npm ci
```

Create the local .env configuration using the provided environment template.

Configure the SQL Server instance, database name, database authentication, application port and JWT signing secret using the variable names supported by the backend.

Start the backend:

```powershell
npm start
```

Default development port: 4000.

## 5. Frontend Configuration

Open a separate terminal in the project directory.

```powershell
cd frontend
npm ci
```

Configure the frontend API URL using the supplied environment template.

Start the frontend:

```powershell
npm run dev
```

Open http://localhost:5173.

## 6. Demonstration Accounts

The project administrator should prepare dedicated demonstration accounts for:

- Administrator
- Seller
- Customer

Demonstration credentials should be provided separately and must not be published in the source repository.

## 7. Production Build Verification

```powershell
npm run build
npm run preview -- --port 4173
```

Open http://localhost:4173.

Keep the backend service running during frontend verification.

## 8. Testing Environment

Use E_commerce_Test for automated integration tests and database-changing test operations.

Do not execute destructive tests against the submitted demonstration database.

## 9. Troubleshooting

| Problem                        | Recommended action                                        |
| ------------------------------ | --------------------------------------------------------- |
| Database connection failure    | Verify SQL Server service, instance and credentials       |
| Port 4000 already in use       | Identify the existing backend process                     |
| Missing dependencies           | Execute npm ci in the appropriate directory               |
| API connection failure         | Verify backend URL and frontend environment configuration |
| Login failure                  | Verify account status and authentication configuration    |
| Production preview API failure | Verify API URL and backend CORS configuration             |

## 10. Security Notes

Never expose database passwords or JWT signing secrets in the frontend, screenshots, documentation or Git repository.
