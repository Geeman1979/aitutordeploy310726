#!/bin/bash
echo "=== aiTutor Deployment ==="
echo ""

if [ ! -f .env ]; then
  echo "ERROR: .env file not found. Copy .env.example to .env and fill in your keys."
  exit 1
fi

echo "1. Installing dependencies..."
npm install

echo "2. Generating Prisma client..."
npx prisma generate

echo "3. Pushing database schema..."
npx prisma db push --accept-data-loss

echo "4. Seeding default users..."
npx tsx prisma/seed.ts

echo "5. Building..."
npm run build

echo "Done! Start with: npm start"
