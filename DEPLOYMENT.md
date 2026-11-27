# Deploying to a VPS (Ubuntu + Nginx + PM2)

Uploaded files (product images, CVs) are stored **inside MongoDB (GridFS)**, not
on the server's disk, so they survive redeploys and there are no folder
permission problems. What matters on a VPS is that uploads can *reach* the app.

## 1. Server setup (once)

```bash
# Node.js 22 LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs nginx
sudo npm install -g pm2
```

MongoDB: either install MongoDB Community Server on the VPS, or use a free
MongoDB Atlas cluster (allow the VPS IP under *Network Access*).

## 2. Upload the code and install

Copy the project **without** `node_modules` and `.next`, then on the server:

```bash
cd /var/www/mvtechnics
npm ci            # install on the server itself (see "Common problems")
```

Create `.env` (copy `.env.example`) and fill in at least:

| Variable | Example |
|---|---|
| `MONGODB_URI` | `mongodb://127.0.0.1:27017` or your Atlas `mongodb+srv://…` URI |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | your admin login |
| `AUTH_SECRET` | random, 32+ characters |
| `SITE_URL` | `https://mvtechnics.in` (used in email links) |
| `SMTP_*`, `MAIL_FROM` | for notification and reply emails |

## 3. Build and start

```bash
npm run build
pm2 start deploy/ecosystem.config.cjs
pm2 save && pm2 startup      # restart automatically after a reboot
```

## 4. Nginx + SSL

```bash
sudo cp deploy/nginx.conf /etc/nginx/sites-available/mvtechnics
sudo ln -s /etc/nginx/sites-available/mvtechnics /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d mvtechnics.in -d www.mvtechnics.in
```

## Updating the site later

```bash
git pull            # or upload the changed files
npm ci && npm run build
pm2 restart mvtechnics
```

## Common problems

| Symptom | Cause | Fix |
|---|---|---|
| Image/CV upload fails with "The file is too large for the server" | Nginx's default 1 MB body limit | `client_max_body_size 10M;` (60M for `/api/admin/upload`, for hero videos; both already in `deploy/nginx.conf`), reload nginx |
| Admin forms fail with "Invalid Server Actions request" | Nginx not passing the `Host` header | Use `deploy/nginx.conf` (sets `Host` and `X-Forwarded-Host`) |
| Login succeeds but goes straight back to the login page | Cookie marked Secure on plain `http://` | Handled automatically. If you run behind an unusual proxy, set `COOKIE_SECURE=false` (http) or `true` (https) in `.env` |
| Images show but aren't optimised / `sharp` errors | `node_modules` copied from Windows | Delete `node_modules` on the server and run `npm ci` there |
| "MongoDB unavailable" in the log | MongoDB not running / Atlas IP not allowed | `sudo systemctl start mongod`, or add the VPS IP in Atlas |
| Everyone gets "Too many login attempts" | Nginx not sending the visitor IP | Use `deploy/nginx.conf` (sets `X-Forwarded-For`) |

Uploads are limited to **5 MB** by the app (JPG/PNG/WebP/GIF/AVIF images,
PDF/DOC/DOCX CVs) and **50 MB** for hero slider videos (MP4/WebM),
checked by file content, not just the extension.
