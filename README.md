# Alfa Energy Tech — Standalone E-Commerce Platform

Modern, standalone e-commerce platform replacing the legacy WordPress/WooCommerce site (`alfa.lk`) with full migrated product, customer, blog, and historical order data.

## Architecture
- **`apps/storefront`** → `dev.alfa.lk` — Next.js 16 (SSR, React 19, TypeScript, Tailwind CSS v4, Framer Motion, Embla Carousels, SEO JSON-LD & Sitemap)
- **`apps/admin`** → `admin.alfa.lk` — Admin Dashboard Pro (React 19, Vite, Recharts Analytics, Manual Orders & Staff Discounts, Invoice PDF/Print/Email, Products Pro CRUD, Quotations, Blog CMS, OWASP Audit Logs)
- **`apps/api`** → `api.alfa.lk` — Laravel 13.45 (PHP 8.4, MariaDB/MySQL, Sanctum, Spatie RBAC, DomPDF, Google2FA TOTP, Argon2id)

## Documentation
- Hostinger Git Deployment Guide: [docs/HOSTINGER-DEPLOY.md](docs/HOSTINGER-DEPLOY.md)
- OWASP ASVS Level 3 Security Controls: [docs/OWASP-ASVS-L3.md](docs/OWASP-ASVS-L3.md)

## Quick Local Start (Windows)
```powershell
powershell -ExecutionPolicy Bypass -File tools/dev/start-all.ps1
```
