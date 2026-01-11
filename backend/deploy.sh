#!/bin/bash

# Exit on error
set -e

echo "🚀 Starting Melodio Production Deployment..."

# Load environment variables
source .env.production

# Build and deploy
docker-compose down
docker-compose build --no-cache
docker-compose up -d

# Run migrations
docker-compose exec backend flask db upgrade

# Health check
sleep 10
echo "✅ Performing health check..."
curl -f http://localhost:5000/health || exit 1

echo "🎉 Deployment completed successfully!"
echo "📊 Access your application at: https://yourdomain.com"