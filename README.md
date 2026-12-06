# PrismTech — Phase 1 foundation
Requires Node 22 and SQL Server 2022. Create E_commerce in SSMS if absent. Review existing table definitions before migration. Enable TCP/IP and SQL Browser for named-instance discovery or set the actual DB_PORT. Copy backend/.env.example to backend/.env and enter your password locally. Never commit it.

In backend: npm install, npm run migrate, npm start. Optionally run database/002_seed.sql in SSMS against E_commerce. In frontend: npm install, npm run dev. Open http://localhost:5173. Health endpoint: http://localhost:4000/api/health.

This is an initial catalog foundation, not a complete marketplace. SQL connection and dependency installation have not been verified. No GitHub push performed.

## Phase 2 upgrade
Back up your database first and review the additive migration. In backend, run npm install, update your existing .env with JWT_SECRET (generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`), then npm run migrate and npm start. Do not overwrite your existing .env. Run 002_seed.sql and 004_seed_brands.sql in E_commerce if desired. In frontend run npm install and npm run dev. Register an account; public registration always creates a Customer. To authorize your own administrator or seller account, a DBA can execute `UPDATE dbo.Users SET Role=N'Administrator' WHERE Email=N'your-registered-email';` (or Seller). Sign in again. Configure SMTP variables for password recovery. Sessions are intentionally held in memory and cleared on reload. Logout revokes refresh tokens; existing access tokens expire after 15 minutes.

API: POST /api/auth/register, login, refresh, logout, forgot, reset; GET /api/auth/me; GET /api/products, /api/products/:id, /api/products/mine; POST /api/products; PUT/DELETE /api/products/:id; GET/POST /api/categories and /api/brands; PUT/DELETE /api/categories/:id and /api/brands/:id. Product listing now returns {rows,total,page} rather than an array.

Limitations: no live SQL Server verification; email ownership verification, normalized permission tables, multiple product images, specifications, discounts, profile and account administration remain outstanding. SQL scripts use Sequelize raw queries, not ORM models or Sequelize CLI migrations. No GitHub changes made.
