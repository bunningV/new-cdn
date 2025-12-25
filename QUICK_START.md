# 🚀 Quick Start Guide

## ✅ What's Already Done

1. ✅ **Environment Configuration**: Created `.env` file with all required variables
   - Database URL configured for local PostgreSQL
   - NextAuth secret generated automatically
   - All necessary environment variables set

2. ✅ **Dependencies Installed**: All npm packages installed successfully

3. ✅ **Prisma Client Generated**: Database client ready to use

4. ✅ **Setup Scripts Created**: Automated scripts for database setup

## 📋 Next Steps

### Step 1: Install PostgreSQL

Since PostgreSQL is not currently installed, run:

```bash
sudo apt update
sudo apt install -y postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### Step 2: Run Quick Start Script

After PostgreSQL is installed, run the automated setup:

```bash
./quick-start.sh
```

This script will:
- ✅ Verify PostgreSQL is running
- ✅ Create the database
- ✅ Set up database user and permissions
- ✅ Run all migrations
- ✅ Seed the database with initial data (admin user, roles, etc.)

### Step 3: Start Development Server

```bash
npm run dev
```

Visit **http://localhost:3000** in your browser.

## 🔑 Default Login Credentials

After seeding, you can log in with:

**Admin Account:**
- Email: `youssef201.dev@gmail.com`
- Password: `005100`

**Test User Accounts:**
- Email: `john.doe@example.com` / Password: `Test1234`
- Email: `jane.smith@example.com` / Password: `Test1234`

## 📝 Manual Setup (Alternative)

If you prefer to set up manually:

```bash
# 1. Set up database
./setup-db.sh

# 2. Run migrations
npm run db:migrate

# 3. Seed database
npm run db:seed

# 4. Start server
npm run dev
```

## 🔧 Troubleshooting

### PostgreSQL Connection Issues

If you get connection errors:

1. **Check if PostgreSQL is running:**
   ```bash
   sudo systemctl status postgresql
   ```

2. **Start PostgreSQL:**
   ```bash
   sudo systemctl start postgresql
   ```

3. **Verify connection:**
   ```bash
   psql -U postgres -d platinum_drive -h localhost
   ```

### Port Already in Use

If port 3000 is busy:
```bash
PORT=3001 npm run dev
```

### Reset Database

To start fresh:
```bash
npx prisma migrate reset
npm run db:seed
```

## 📚 Additional Resources

- See `SETUP_LOCAL.md` for detailed setup instructions
- See `README.md` for full project documentation
- See `TEST_USERS.md` for test account information

## 🎯 What's Next?

After the app is running:

1. **Configure Email** (Optional): Set up SMTP in Admin Panel for email verification & 2FA
2. **Customize Settings**: Visit Admin Panel → System Settings to configure the platform
3. **Upload Files**: Start using the file management features

---

**Need Help?** Check the troubleshooting section or review the detailed documentation in `SETUP_LOCAL.md`.

