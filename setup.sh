#!/bin/bash

echo "🚀 Setting up ShopFlow Shopper with Couchbase..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Start infrastructure services
echo "📦 Starting infrastructure services..."
docker-compose up -d

# Wait for Couchbase to be ready
echo "⏳ Waiting for Couchbase to be ready..."
until curl -s http://localhost:8091/pools > /dev/null; do
    echo "   Waiting for Couchbase..."
    sleep 5
done

echo "✅ Couchbase is ready!"

# Initialize Couchbase
echo "🔧 Initializing Couchbase..."
./init-couchbase.sh

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build shared library
echo "🔨 Building shared library..."
cd libs/shared
npm install
npm run build
cd ../..

echo "✅ Setup complete!"
echo ""
echo "🎉 ShopFlow Shopper is ready to use!"
echo ""
echo "📋 Next steps:"
echo "1. Start the microservices: npm run start:dev"
echo "2. Access the frontend: http://localhost:3000"
echo "3. Access Couchbase UI: http://localhost:8091"
echo "4. Check LocalStack: http://localhost:4566"
echo ""
echo "🔧 Configuration:"
echo "- Couchbase: Administrator / password"
echo "- Bucket: shopflow"
echo "- Collections: users, products, requests, request_items, invoices, outbox_messages"
