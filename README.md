# PrismTech — Phase 1 foundation
Requires Node 22 and SQL Server 2022. Create E_commerce in SSMS if absent. Review existing table definitions before migration. Enable TCP/IP and SQL Browser for named-instance discovery or set the actual DB_PORT. Copy backend/.env.example to backend/.env and enter your password locally. Never commit it.

In backend: npm install, npm run migrate, npm start. Optionally run database/002_seed.sql in SSMS against E_commerce. In frontend: npm install, npm run dev. Open http://localhost:5173. Health endpoint: http://localhost:4000/api/health.

This is an initial catalog foundation, not a complete marketplace. Dependency installation, frontend build, SQL Server connectivity, migrations, API integration and end-to-end tests remain unverified. Backend syntax checks were reported passed during initial generation. No milestone release is claimed. The develop branch is for work in progress; main is preserved.
