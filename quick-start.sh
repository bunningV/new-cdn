#!/bin/bash

# Platinum Drive - Quick Start Script
# This script automates the setup process after PostgreSQL is installed

set -e

echo "🚀 Platinum Drive - Quick Start"
echo "==============================="
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ .env file not found. Please create it first."
    exit 1
fi

echo "✅ .env file found"
echo ""

# Check if PostgreSQL is installed and running
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed."
    echo "Please install PostgreSQL first:"
    echo "  sudo apt update && sudo apt install -y postgresql postgresql-contrib"
    exit 1
fi

if ! pg_isready -q; then
    echo "⚠️  PostgreSQL is not running. Attempting to start..."
    if command -v systemctl &> /dev/null; then
        sudo systemctl start postgresql
        sleep 2
    fi
    
    if ! pg_isready -q; then
        echo "❌ PostgreSQL is still not running. Please start it manually."
        exit 1
    fi
fi

echo "✅ PostgreSQL is running"
echo ""

# Run database setup script
echo "📦 Setting up database..."
./setup-db.sh

echo ""
echo "🔄 Running database migrations..."
npm run db:migrate

echo ""
echo "🌱 Seeding database..."
npm run db:seed

echo ""
echo "✅ Setup complete!"
echo ""
echo "🎉 You can now start the development server:"
echo "   npm run dev"
echo ""
echo "The application will be available at: http://localhost:3000"
echo ""
echo "Default admin credentials:"
echo "  Email: youssef201.dev@gmail.com"
echo "  Password: 005100"
echo ""

