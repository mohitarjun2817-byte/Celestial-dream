# Celestial Dream — Cloudflare Pages + D1

A responsive celestial-themed event site with interactive tarot cards, registration API, D1 persistence, and a password-protected organiser API.

## Included
- React + Vite frontend
- Animated starfield and constellation SVG
- Three flip cards: Painting, Crafts, Digital Art
- Registration form with category preselection
- Cloudflare Pages Functions API (`/api/register`)
- Admin API (`/api/admin`) protected by an `ADMIN_PASSWORD` secret
- D1 schema and unique college + roll number + category constraint

## Before launch
The event date is set to **9 December 2026**. The form stores the four requested fields plus a timestamp. A private organiser dashboard is available at `/admin`; sign in with the ADMIN_PASSWORD secret to search, filter and export CSV.

## Deploy to Cloudflare

### 1. Install Node.js
Install Node.js 20+ on your computer.

### 2. Create the D1 database
```bash
npx wrangler login
npx wrangler d1 create celestial-dream-registrations
```
Copy the `database_id` from the command output into `wrangler.toml`, replacing `REPLACE_WITH_YOUR_D1_DATABASE_ID`.

### 3. Create the table
```bash
npx wrangler d1 execute celestial-dream-registrations --file=./schema.sql
```

### 4. Install and build
```bash
npm install
npm run build
```

### 5. Set the admin secret
Choose a long, unique password and run:
```bash
npx wrangler pages secret put ADMIN_PASSWORD
```
Enter the password when prompted. Do not put it in source code or share it publicly.

### 6. Deploy
Create a Pages project once:
```bash
npx wrangler pages project create celestial-dream
```
Then deploy:
```bash
npx wrangler pages deploy dist --project-name=celestial-dream
```

### 7. Bind D1 to Pages
In Cloudflare Dashboard:
1. Open **Workers & Pages** → **celestial-dream**.
2. Open **Settings** → **Bindings**.
3. Add **D1 database** binding.
4. Variable name: `DB`.
5. Select `celestial-dream-registrations`.
6. Save and redeploy.

Also set `ADMIN_PASSWORD` under the Pages project's **Settings → Variables and Secrets** if you deploy through the dashboard. Use a secret, not a plain public variable.

### 8. Verify
- Open your `*.pages.dev` URL.
- Submit one test registration.
- Check D1:
```bash
npx wrangler d1 execute celestial-dream-registrations --command="SELECT * FROM registrations ORDER BY created_at DESC;"
```
- Open `https://YOUR_SITE.pages.dev/admin` to use the organiser dashboard. You can also test the admin API with a bearer token:
```bash
curl -H "Authorization: Bearer YOUR_ADMIN_PASSWORD" "https://YOUR_SITE.pages.dev/api/admin"
```

## Important security notes
- Do not expose the admin password in frontend code.
- The admin endpoint is protected by a bearer secret. Keep the password private.
- The unique index prevents the same roll number at the same college from registering twice in the same category.
- Before public launch, consider adding Cloudflare Turnstile to reduce automated spam and a proper admin dashboard UI.
- Registration data is personal information. Restrict dashboard access to the organisers who need it.

## Local development
The frontend can be previewed with:
```bash
npm run dev
```
The registration API requires Cloudflare Pages Functions and a D1 binding, so test the full form using a local Pages/Wrangler environment after setting up the D1 binding:
```bash
npx wrangler pages dev dist
```
