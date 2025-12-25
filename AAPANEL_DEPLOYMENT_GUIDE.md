# aaPanel Deployment Guide

## Overview

This guide covers potential challenges and solutions when deploying Platinum Drive to **aaPanel** (a popular Chinese web hosting control panel, similar to cPanel).

## ⚠️ Common Challenges & Solutions

### 1. **Node.js Version Requirements**

**Challenge**: aaPanel may have older Node.js versions by default.

**Solution**:
```bash
# Check current Node.js version
node -v

# If version < 20, install Node.js 20+ via aaPanel:
# 1. Go to: App Store → Runtime Environment
# 2. Install: Node.js Version Manager (nvm)
# 3. Install Node.js 20.x or higher

# Or via SSH:
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 20
nvm use 20
```

**Required**: Node.js 20.x or higher (project uses Next.js 15.5.9)

---

### 2. **Next.js Standalone Output Configuration**

**Challenge**: Next.js needs `standalone` output mode for production deployment.

**Solution**: Check `next.config.ts`:
```typescript
// Ensure output is set to 'standalone'
export default {
  output: 'standalone', // Required for production
  // ... other config
}
```

**If not set**, add to `next.config.ts`:
```typescript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  // ... existing config
}

export default nextConfig
```

---

### 3. **Prisma Client Generation**

**Challenge**: Prisma Client must be generated before building.

**Solution**:
```bash
# Before build, generate Prisma Client
npx prisma generate

# Then build
npm run build
```

**Or add to build script in package.json**:
```json
{
  "scripts": {
    "build": "prisma generate && next build",
    "postinstall": "prisma generate"
  }
}
```

---

### 4. **MySQL Database Connection**

**Challenge**: aaPanel MySQL might use different connection settings.

**Solution**:
```env
# In .env file, use aaPanel MySQL credentials:
DATABASE_URL="mysql://username:password@localhost:3306/database_name"

# Common aaPanel MySQL settings:
# - Host: localhost (or 127.0.0.1)
# - Port: 3306 (default)
# - Username: Created in aaPanel → Database
# - Password: Set in aaPanel → Database
# - Database: Created in aaPanel → Database
```

**Steps in aaPanel**:
1. Go to: **Database** → **MySQL**
2. Create new database
3. Create database user
4. Grant privileges
5. Copy connection string to `.env`

---

### 5. **Environment Variables Configuration**

**Challenge**: aaPanel may not support `.env` files directly.

**Solution A - Use .env file**:
```bash
# Upload .env file to project root via File Manager or SSH
# Make sure it's in the same directory as package.json
```

**Solution B - Use aaPanel Environment Variables**:
1. Go to: **Website** → **Your Site** → **Settings**
2. Find: **Environment Variables** or **.env Configuration**
3. Add all required variables:
   ```env
   DATABASE_URL=mysql://user:pass@localhost:3306/dbname
   NEXTAUTH_SECRET=your-secret-key-min-32-chars
   NEXTAUTH_URL=https://yourdomain.com
   AUTH_TRUST_HOST=true
   NODE_ENV=production
   ```

**Required Environment Variables**:
```env
# Database (Required)
DATABASE_URL="mysql://user:password@localhost:3306/platinum_drive"

# NextAuth (Required)
NEXTAUTH_SECRET="your-secret-key-minimum-32-characters"
NEXTAUTH_URL="https://yourdomain.com"
AUTH_TRUST_HOST="true"

# Application (Required)
NODE_ENV="production"

# Email (Optional)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
SMTP_FROM="noreply@yourdomain.com"

# FTP/CDN (Optional - if using CDN)
FTP_HOST="your-ftp-host"
FTP_PORT="21"
FTP_USER="your-ftp-user"
FTP_PASSWORD="your-ftp-password"
```

---

### 6. **File Permissions**

**Challenge**: Next.js needs write permissions for `.next` and `public/uploads`.

**Solution**:
```bash
# Set correct permissions via SSH:
cd /www/wwwroot/yourdomain.com  # Your project path

# Set ownership (replace 'www' with your web server user)
chown -R www:www .

# Set directory permissions
find . -type d -exec chmod 755 {} \;
find . -type f -exec chmod 644 {} \;

# Special permissions for uploads
chmod -R 755 public/uploads
chmod -R 755 .next
```

**Common aaPanel web server users**:
- `www` (most common)
- `www-data`
- `nginx`
- Check in aaPanel: **Website** → **Settings** → **Run User**

---

### 7. **Port Configuration**

**Challenge**: aaPanel might use different ports or require reverse proxy.

**Solution A - PM2 Process Manager** (Recommended):
```bash
# Install PM2 globally
npm install -g pm2

# Start application with PM2
pm2 start npm --name "platinum-drive" -- start

# Or use ecosystem file (pm2.config.js):
module.exports = {
  apps: [{
    name: 'platinum-drive',
    script: 'node',
    args: 'server.js',
    cwd: '/www/wwwroot/yourdomain.com',
    instances: 1,
    exec_mode: 'fork',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    }
  }]
}

# Start with config
pm2 start pm2.config.js
pm2 save
pm2 startup
```

**Solution B - aaPanel Node.js App**:
1. Go to: **App Store** → **Node.js**
2. Create new Node.js app
3. Set:
   - **Project Path**: `/www/wwwroot/yourdomain.com`
   - **Startup File**: `server.js` (from `.next/standalone/`)
   - **Port**: `3000` (or custom port)
   - **Run User**: `www`

---

### 8. **Reverse Proxy Setup (Nginx)**

**Challenge**: Need to configure Nginx to proxy requests to Next.js.

**Solution**: Configure in aaPanel:
1. Go to: **Website** → **Your Site** → **Settings** → **Configuration File**
2. Add/Update Nginx configuration:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    
    # Redirect HTTP to HTTPS (if SSL enabled)
    # return 301 https://$server_name$request_uri;
    
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Increase timeouts for large file uploads
        proxy_connect_timeout 300s;
        proxy_send_timeout 300s;
        proxy_read_timeout 300s;
    }
    
    # Increase client body size for file uploads
    client_max_body_size 500M;
}
```

3. **Reload Nginx**:
   ```bash
   # In aaPanel: Website → Settings → Reload
   # Or via SSH:
   nginx -t  # Test configuration
   nginx -s reload  # Reload
   ```

---

### 9. **SSL/HTTPS Configuration**

**Challenge**: Need SSL certificate for production.

**Solution**:
1. Go to: **Website** → **Your Site** → **SSL**
2. Choose:
   - **Let's Encrypt** (Free, auto-renewal)
   - **Cloudflare** (If using Cloudflare)
   - **Custom Certificate** (If you have one)
3. Enable **Force HTTPS**
4. Update `NEXTAUTH_URL` in `.env`:
   ```env
   NEXTAUTH_URL="https://yourdomain.com"
   ```

---

### 10. **Build Process**

**Challenge**: Building Next.js app requires sufficient memory and time.

**Solution**:
```bash
# Increase Node.js memory limit (if build fails)
export NODE_OPTIONS="--max-old-space-size=4096"

# Build the application
npm install
npx prisma generate
npm run build

# Verify build output
ls -la .next/standalone/
```

**If build fails due to memory**:
- Upgrade server RAM
- Or use swap space:
  ```bash
  # Create 2GB swap
  sudo fallocate -l 2G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  ```

---

### 11. **Database Migrations**

**Challenge**: Need to run Prisma migrations on production.

**Solution**:
```bash
# Run migrations (production mode)
npx prisma migrate deploy

# Generate Prisma Client
npx prisma generate

# Seed database (optional, only first time)
npm run db:seed
```

**⚠️ Important**: 
- Use `migrate deploy` (not `migrate dev`) in production
- Backup database before migrations
- Test migrations on staging first

---

### 12. **File Upload Directory**

**Challenge**: Need to create and set permissions for upload directories.

**Solution**:
```bash
# Create upload directories
mkdir -p public/uploads/avatars
mkdir -p public/uploads/files

# Set permissions
chmod -R 755 public/uploads
chown -R www:www public/uploads
```

**Or via aaPanel File Manager**:
1. Navigate to `public/uploads/`
2. Create folders: `avatars`, `files`
3. Set permissions: `755` for folders, `644` for files

---

### 13. **PM2 Auto-Start on Reboot**

**Challenge**: Application should auto-start after server reboot.

**Solution**:
```bash
# Save PM2 process list
pm2 save

# Generate startup script
pm2 startup

# Follow the instructions shown (usually requires sudo)
# Example output:
# sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u www --hp /home/www
```

---

### 14. **Log Management**

**Challenge**: Need to monitor application logs.

**Solution**:
```bash
# View PM2 logs
pm2 logs platinum-drive

# View specific log file
tail -f /www/wwwroot/yourdomain.com/.next/standalone/.next/server.log

# Or in aaPanel:
# Website → Your Site → Logs
```

---

## 📋 Complete Deployment Checklist

### Pre-Deployment
- [ ] Node.js 20+ installed
- [ ] MySQL database created in aaPanel
- [ ] Database user created with proper permissions
- [ ] `.env` file configured with all variables
- [ ] Domain DNS configured
- [ ] SSL certificate ready (or Let's Encrypt)

### Deployment Steps
- [ ] Upload project files to `/www/wwwroot/yourdomain.com`
- [ ] Install dependencies: `npm install --production`
- [ ] Generate Prisma Client: `npx prisma generate`
- [ ] Run database migrations: `npx prisma migrate deploy`
- [ ] Seed database (first time only): `npm run db:seed`
- [ ] Build application: `npm run build`
- [ ] Create upload directories: `public/uploads/avatars`, `public/uploads/files`
- [ ] Set file permissions (755 for dirs, 644 for files)
- [ ] Configure Nginx reverse proxy
- [ ] Set up PM2 or Node.js app in aaPanel
- [ ] Configure SSL certificate
- [ ] Test application: `https://yourdomain.com`

### Post-Deployment
- [ ] Test login functionality
- [ ] Test file upload
- [ ] Test file download
- [ ] Check error logs
- [ ] Monitor PM2 status: `pm2 status`
- [ ] Set up auto-start on reboot
- [ ] Configure backup strategy

---

## 🔧 Troubleshooting

### Issue: "Cannot find module '@prisma/client'"
**Solution**:
```bash
npx prisma generate
npm install
```

### Issue: "Database connection failed"
**Solution**:
- Check MySQL is running: `systemctl status mysql`
- Verify DATABASE_URL in `.env`
- Test connection: `mysql -u username -p database_name`

### Issue: "Port 3000 already in use"
**Solution**:
```bash
# Find process using port 3000
lsof -i :3000

# Kill process or change port in .env
PORT=3001 npm start
```

### Issue: "Permission denied" errors
**Solution**:
```bash
# Fix ownership
chown -R www:www /www/wwwroot/yourdomain.com

# Fix permissions
find /www/wwwroot/yourdomain.com -type d -exec chmod 755 {} \;
find /www/wwwroot/yourdomain.com -type f -exec chmod 644 {} \;
```

### Issue: "Build fails with memory error"
**Solution**:
```bash
# Increase Node.js memory
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

### Issue: "Next.js 404 errors"
**Solution**:
- Check `output: 'standalone'` in `next.config.ts`
- Verify `.next/standalone` directory exists after build
- Check Nginx proxy configuration

---

## 📚 Additional Resources

- **aaPanel Documentation**: https://doc.aapanel.com/
- **Next.js Deployment**: https://nextjs.org/docs/deployment
- **Prisma Deployment**: https://www.prisma.io/docs/guides/deployment
- **PM2 Documentation**: https://pm2.keymetrics.io/docs/

---

## 🎯 Quick Start Commands

```bash
# 1. Install dependencies
npm install

# 2. Generate Prisma Client
npx prisma generate

# 3. Run migrations
npx prisma migrate deploy

# 4. Seed database (first time)
npm run db:seed

# 5. Build application
npm run build

# 6. Start with PM2
pm2 start npm --name "platinum-drive" -- start
pm2 save
pm2 startup
```

---

**Last Updated**: 2025-01-22  
**Tested With**: aaPanel 6.x, Node.js 20.x, MySQL 8.0, Next.js 15.5.9

