# Hostinger Deployment Guide (VS Code → Git → Hostinger)

All three apps live cleanly inside the `alfa-platform` Git repository and deploy independently to your three SSL-enabled subdomains:

| Subdomain | App Folder | Hostinger Deployment Type |
|---|---|---|
| `api.alfa.lk` | `apps/api` | PHP 8.3+ Website (`/domains/alfa.lk/public_html/api`) + MySQL |
| `new.alfa.lk` | `apps/storefront` | Hostinger **Web App** (Next.js SSR preset, Node.js 22 LTS, `/domains/new.alfa.lk/public_html`) |
| `admin.alfa.lk` | `apps/admin` | Static React SPA (`/domains/alfa.lk/public_html/admin`) |

---

## 1. Push from VS Code to GitHub
```bash
cd alfa-platform
git remote add origin https://github.com/<your-org>/alfa-platform.git
git push -u origin main
```

## 2. Deploy Backend API (`api.alfa.lk`)
1. In Hostinger hPanel → **Databases**, create a MySQL database (e.g., `u12345_alfa`) and user.
2. Connect `api.alfa.lk` to your GitHub repo via hPanel **Git** (or SSH via GitHub Actions).
3. Point `api.alfa.lk` document root to `apps/api/public` and select **PHP 8.4**.
4. Create `apps/api/.env` on Hostinger with production values:
   - `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://api.alfa.lk`
   - `FRONTEND_URL=https://dev.alfa.lk`, `ADMIN_URL=https://admin.alfa.lk`
   - `DB_CONNECTION=mysql` + your Hostinger DB credentials
   - `MAIL_MAILER=smtp` + Hostinger SMTP credentials (`sales@alfa.lk`)
5. Run over SSH:
   ```bash
   cd apps/api
   composer install --no-dev --optimize-autoloader
   php artisan migrate --force
   php artisan config:cache && php artisan route:cache && php artisan view:cache
   ```
6. To carry over all migrated WooCommerce history, export your local `alfa` MariaDB database (`mariadb-dump`) and import into Hostinger phpMyAdmin, plus upload `apps/api/public/media/`.

## 3. Deploy Storefront (`dev.alfa.lk` — Next.js Web App)
1. In Hostinger hPanel → **Websites → Add Website → Node.js Web App**, attach `dev.alfa.lk` and connect your GitHub repo.
2. Select **Next.js** preset, **Node.js 22.x**, root directory `apps/storefront`.
3. Add Environment Variables:
   - `NEXT_PUBLIC_API_URL=https://api.alfa.lk`
   - `NEXT_PUBLIC_SITE_URL=https://dev.alfa.lk`
   - `NEXT_PUBLIC_ADMIN_URL=https://admin.alfa.lk`
4. Every `git push` from VS Code automatically triggers a fresh SSR build and zero-downtime deploy!

## 4. Deploy Admin Dashboard (`admin.alfa.lk`)
1. Set `apps/admin/.env.production`:
   ```env
   VITE_API_URL=https://api.alfa.lk
   VITE_STOREFRONT_URL=https://dev.alfa.lk
   ```
2. Run `npm run build` in `apps/admin` (or let `.github/workflows/ci.yml` build & sync `apps/admin/dist/` to `admin.alfa.lk/public_html`).
3. Keep `apps/admin/public/.htaccess` in place so React Router client-side URLs (`/orders`, `/products`, etc.) work on reload.

## 5. Connecting OnePay & Koko Sandbox Keys (Later)
When ready, add your merchant credentials to `apps/api/.env` (`ONEPAY_DEMO_MODE=false`, `ONEPAY_APP_ID`, `ONEPAY_APP_TOKEN`, `ONEPAY_HASH_SALT`, `KOKO_DEMO_MODE=false`, `KOKO_MERCHANT_ID`, `KOKO_API_KEY`, `KOKO_PRIVATE_KEY`).
