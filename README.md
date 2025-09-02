# ShopFlow Shopper - Microservices E-commerce Platform

A modern e-commerce platform built with microservices architecture using NestJS, Couchbase, and Ottoman ODM.

## Architecture

The platform consists of the following microservices:

- **Web Server**: REST API gateway and web interface
- **Billing Service**: Payment processing with Stripe integration
- **Email Service**: Email notifications and templates
- **Invoice Service**: PDF invoice generation
- **Shipping Service**: Shipping partner integration
- **Frontend**: React-based user interface

## Technology Stack

- **Backend**: NestJS (Node.js framework)
- **Database**: Couchbase (NoSQL document database)
- **ODM**: Ottoman (Couchbase ODM for Node.js)
- **Message Broker**: AWS SQS (via LocalStack for development)
- **Payment**: Stripe
- **Frontend**: React + Vite
- **Containerization**: Docker & Docker Compose

## Prerequisites

- Docker and Docker Compose
- Node.js 18+ and npm
- AWS CLI (optional, for production)

## Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd shopper
   ```

2. **Start the infrastructure services**
   ```bash
   docker-compose up -d
   ```

   This will start:
   - Couchbase (port 8091 for web UI)
   - Redis (port 6379)
   - LocalStack (port 4566 for SQS)

3. **Initialize Couchbase**
   ```bash
   # Wait for Couchbase to be ready (check http://localhost:8091)
   # Then run the initialization script
   ./init-couchbase.sh
   ```

4. **Install dependencies**
   ```bash
   npm install
   ```

5. **Build the shared library**
   ```bash
   cd libs/shared
   npm install
   npm run build
   cd ../..
   ```

6. **Start the microservices**
   ```bash
   # Start all services in development mode
   npm run start:dev
   ```

## Database Setup

### Couchbase Configuration

The application uses Couchbase as the primary database with the following configuration:

- **Connection**: `couchbase://localhost`
- **Bucket**: `shopflow`
- **Username**: `Administrator`
- **Password**: `password`

### Collections

The application uses the following collections in the `shopflow` bucket:

- `users` - User accounts and profiles
- `products` - Product catalog
- `requests` - Order requests
- `request_items` - Individual items in orders
- `invoices` - Generated invoices
- `outbox_messages` - Event outbox for reliable messaging

### Indexes

Primary indexes are automatically created for all collections during initialization.

## Environment Variables

Create a `.env` file in the root directory:

```env
# Couchbase Configuration
COUCHBASE_CONNECTION_STRING=couchbase://localhost
COUCHBASE_USERNAME=Administrator
COUCHBASE_PASSWORD=password
COUCHBASE_BUCKET_NAME=shopflow
COUCHBASE_SCOPE_NAME=_default

# AWS Configuration (for SQS)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=test
AWS_SECRET_ACCESS_KEY=test
SQS_QUEUE_URL=http://localhost:4566/000000000000/shopflow-events

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

# Email Configuration
EMAIL_FROM=noreply@shopflow.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Shipping Configuration
SHIPPING_API_KEY=your-shipping-api-key
SHIPPING_BASE_URL=https://api.shipping-partner.com
```

## Development

### Project Structure

```
shopper/
├── apps/
│   ├── billing-service/     # Payment processing
│   ├── email-service/       # Email notifications
│   ├── invoice-service/     # Invoice generation
│   ├── shipping-service/    # Shipping integration
│   ├── web-server/         # REST API gateway
│   └── frontend/           # React frontend
├── libs/
│   └── shared/             # Shared types and utilities
├── docker-compose.yml      # Infrastructure services
├── init-couchbase.sh       # Couchbase initialization
└── README.md
```

### Running Individual Services

```bash
# Start a specific service
cd apps/web-server
npm run start:dev

# Or start all services
npm run start:dev
```

### Database Operations

The application uses Ottoman ODM for database operations. All models are defined in `libs/shared/src/models/` and provide:

- CRUD operations
- Query methods
- Relationship handling
- Validation

### Event-Driven Architecture

The platform uses an event-driven architecture with:

1. **Outbox Pattern**: Reliable event publishing
2. **SQS**: Message queuing
3. **Event Types**: Standardized event definitions

## API Endpoints

### Web Server (Port 3000)

- `GET /products` - List all products
- `POST /products` - Create a new product
- `GET /requests` - List all requests
- `POST /requests` - Create a new request
- `GET /requests/:id` - Get request details

## Testing

```bash
# Run tests for all services
npm test

# Run tests for a specific service
cd apps/web-server
npm test
```

## Production Deployment

1. **Update environment variables** for production settings
2. **Set up Couchbase cluster** with proper security
3. **Configure AWS SQS** for production
4. **Set up monitoring and logging**
5. **Deploy using your preferred method** (Docker, Kubernetes, etc.)

## Troubleshooting

### Couchbase Connection Issues

1. Ensure Couchbase is running: `docker-compose ps`
2. Check Couchbase web UI: http://localhost:8091
3. Verify bucket exists: `shopflow`
4. Check connection string in environment variables

### Service Startup Issues

1. Check logs: `docker-compose logs <service-name>`
2. Verify all dependencies are installed
3. Ensure shared library is built
4. Check environment variables

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the MIT License.
