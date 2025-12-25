# Local Setup Guide for Platinum Drive

This guide will help you set up and run Platinum Drive on your local machine.

## Prerequisites

- ✅ Node.js 20.x or higher (You have: v24.11.1)
- ✅ npm (You have: 11.6.2)
- ⚠️ PostgreSQL 14.x or higher (Needs to be installed)

## Step 1: Install PostgreSQL

### For Ubuntu/Debian:
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### For other Linux distributions:
- **Fedora/RHEL**: `sudo dnf install postgresql postgresql-server`
- **Arch Linux**: `sudo pacman -S postgresql`

### For macOS:
```bash
brew install postgresql@14
brew services start postgresql@14
```

### For Windows:
Download and install from [PostgreSQL official website](https://www.postgresql.org/download/windows/)

## Step 2: Create Database and User

After installing PostgreSQL, create the database and user:

```bash
# Switch to postgres user
sudo -u postgres psql

# In PostgreSQL prompt, run:
CREATE DATABASE platinum_drive;
CREATE USER postgres WITH PASSWORD 'postgres';
ALTER USER postgres WITH SUPERUSER;
GRANT ALL PRIVILEGES ON DATABASE platinum_drive TO postgres;
\q
```

**Note**: The default password in `.env` is `postgres`. Change it in `.env` if you use a different password.

## Step 3: Update .env File

The `.env` file has been created with default values. Update the `DATABASE_URL` if your PostgreSQL setup differs:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/platinum_drive"
```

## Step 4: Run Database Migrations

```bash
npm run db:migrate
```

## Step 5: Seed the Database

```bash
npm run db:seed
```

This will create:
- Default roles (admin, user, guest)
- Admin user: `youssef201.dev@gmail.com` / `005100`
- Test users: `john.doe@example.com` / `Test1234` and `jane.smith@example.com` / `Test1234`

## Step 6: Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Troubleshooting

### PostgreSQL Connection Issues

1. **Check if PostgreSQL is running:**
   ```bash
   sudo systemctl status postgresql
   ```

2. **Start PostgreSQL if not running:**
   ```bash
   sudo systemctl start postgresql
   ```

3. **Verify connection:**
   ```bash
   psql -U postgres -d platinum_drive -h localhost
   ```

### Port Already in Use

If port 3000 is already in use, you can change it:
```bash
PORT=3001 npm run dev
```

### Database Migration Errors

If migrations fail, you can reset the database:
```bash
npx prisma migrate reset
npm run db:seed
```

## Next Steps

1. Log in with the admin account: `youssef201.dev@gmail.com` / `005100`
2. Configure email settings in Admin Panel (optional, for email verification & 2FA)
3. Customize system settings via Admin Panel → System Settings

## Environment Variables Reference

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | ✅ Yes |
| `NEXTAUTH_SECRET` | Secret for NextAuth (auto-generated) | ✅ Yes |
| `NEXTAUTH_URL` | Application URL | ✅ Yes |
| `AUTH_TRUST_HOST` | Trust host header | ✅ Yes |
| `SMTP_*` | Email configuration | ❌ Optional |
| `NEXT_PUBLIC_APP_URL` | Public app URL | ❌ Optional |

