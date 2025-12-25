#!/bin/bash

# Platinum Drive - Database Setup Script
# This script helps set up PostgreSQL database for local development

set -e

echo "🚀 Platinum Drive - Database Setup"
echo "=================================="
echo ""

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed."
    echo ""
    echo "Please install PostgreSQL first:"
    echo ""
    echo "For Ubuntu/Debian:"
    echo "  sudo apt update"
    echo "  sudo apt install postgresql postgresql-contrib"
    echo ""
    echo "For macOS:"
    echo "  brew install postgresql@14"
    echo ""
    echo "For other systems, visit: https://www.postgresql.org/download/"
    exit 1
fi

echo "✅ PostgreSQL is installed"
echo ""

# Check if PostgreSQL is running
if ! pg_isready -q; then
    echo "⚠️  PostgreSQL is not running. Attempting to start..."
    if command -v systemctl &> /dev/null; then
        sudo systemctl start postgresql
        sleep 2
    elif command -v brew &> /dev/null; then
        brew services start postgresql@14 || brew services start postgresql
        sleep 2
    else
        echo "❌ Could not start PostgreSQL automatically. Please start it manually."
        exit 1
    fi
fi

if ! pg_isready -q; then
    echo "❌ PostgreSQL is still not running. Please start it manually and try again."
    exit 1
fi

echo "✅ PostgreSQL is running"
echo ""

# Check if database exists
DB_EXISTS=$(sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='platinum_drive'" 2>/dev/null || echo "0")

if [ "$DB_EXISTS" != "1" ]; then
    echo "📦 Creating database 'platinum_drive'..."
    sudo -u postgres psql -c "CREATE DATABASE platinum_drive;" 2>/dev/null || {
        echo "⚠️  Could not create database as postgres user. Trying alternative method..."
        # Try with current user if they have permissions
        createdb platinum_drive 2>/dev/null || {
            echo "❌ Could not create database. Please create it manually:"
            echo "   sudo -u postgres psql -c \"CREATE DATABASE platinum_drive;\""
            exit 1
        }
    }
    echo "✅ Database created"
else
    echo "✅ Database 'platinum_drive' already exists"
fi

# Check if user exists and has permissions
USER_EXISTS=$(sudo -u postgres psql -tAc "SELECT 1 FROM pg_roles WHERE rolname='postgres'" 2>/dev/null || echo "0")

if [ "$USER_EXISTS" == "1" ]; then
    echo "✅ PostgreSQL user 'postgres' exists"
    
    # Set password if needed (for local dev)
    echo "Setting password for postgres user (if not already set)..."
    sudo -u postgres psql -c "ALTER USER postgres WITH PASSWORD 'postgres';" 2>/dev/null || true
else
    echo "⚠️  Creating postgres user..."
    sudo -u postgres psql -c "CREATE USER postgres WITH PASSWORD 'postgres' SUPERUSER;" 2>/dev/null || true
fi

# Grant permissions
echo "Granting permissions..."
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE platinum_drive TO postgres;" 2>/dev/null || true

echo ""
echo "✅ Database setup complete!"
echo ""
echo "Next steps:"
echo "1. Run migrations: npm run db:migrate"
echo "2. Seed database: npm run db:seed"
echo "3. Start dev server: npm run dev"
echo ""

