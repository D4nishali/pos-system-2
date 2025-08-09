# Multi-Store POS System

A comprehensive Point of Sale (POS) system designed for managing multiple store locations with role-based access control, inventory management, and detailed reporting.

## Features

### 🏪 Multi-Store Management
- Manage multiple store locations from a single dashboard
- Store-specific inventory tracking
- Centralized reporting across all locations

### 👥 Role-Based Access Control
- **Admin**: Full system access, user management, store creation
- **Manager**: Store management, inventory control, reporting
- **Cashier**: Sales processing, basic inventory viewing

### 🛒 Point of Sale
- Intuitive product selection interface
- Real-time cart management
- Multiple payment methods (Cash, Card, Digital)
- Receipt generation and printing

### 📦 Inventory Management
- Real-time stock tracking
- Low stock alerts
- Multi-store inventory visibility
- Stock level management (min/max thresholds)

### 📊 Reporting & Analytics
- Sales reports by date range
- Payment method analytics
- Store performance comparison
- Export functionality (CSV)

### 🔐 Security Features
- JWT-based authentication
- Password hashing with bcrypt
- Role-based route protection
- SQL injection prevention

## Technology Stack

### Backend
- **Node.js** with Express.js framework
- **PostgreSQL** database
- **JWT** for authentication
- **bcrypt** for password hashing
- **Helmet** for security headers
- **CORS** for cross-origin requests

### Frontend
- **React 18** with functional components and hooks
- **React Router** for navigation
- **Bootstrap 5** for responsive UI
- **React Bootstrap** for enhanced components
- **Font Awesome** for icons
- **React Toastify** for notifications
- **Axios** for API communication

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd pos-system
```

### 2. Database Setup
```bash
# Start PostgreSQL using Docker (optional)
docker-compose up -d postgres

# Or use your local PostgreSQL installation
# Create database: pos_system
# Create user: pos_user with password: pos_password
```

### 3. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env file with your database credentials
# Run migrations
npm run migrate

# Seed sample data
npm run seed

# Start development server
npm run dev
```

### 4. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm start
```

## Default Login Credentials

After seeding the database, you can use these demo accounts:

### Administrator
- **Email**: admin@pos.com
- **Password**: password123
- **Access**: Full system access

### Cashier
- **Email**: john@pos.com
- **Password**: password123
- **Access**: Sales and basic inventory

### Manager
- **Email**: sarah@pos.com
- **Password**: password123
- **Access**: Store management and reporting

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration (admin only)

### Products
- `GET /api/products` - Get all products
- `POST /api/products` - Create product (admin/manager)
- `PUT /api/products/:id` - Update product (admin/manager)
- `DELETE /api/products/:id` - Delete product (admin only)

### Sales
- `POST /api/sales` - Create new sale
- `GET /api/sales` - Get sales history
- `GET /api/sales/:id` - Get sale details

### Inventory
- `GET /api/inventory` - Get inventory data
- `POST /api/inventory` - Update inventory (admin/manager)
- `GET /api/inventory/low-stock` - Get low stock items

### Stores
- `GET /api/stores` - Get all stores
- `POST /api/stores` - Create store (admin only)

### Users
- `GET /api/users` - Get all users (admin/manager)
- `POST /api/users` - Create user (admin only)
- `PUT /api/users/:id` - Update user (admin only)
- `DELETE /api/users/:id` - Deactivate user (admin only)

## Database Schema

### Main Tables
- **users** - System users with role-based access
- **stores** - Store locations and details
- **products** - Product catalog
- **inventory** - Stock levels per store/product
- **sales** - Sales transactions
- **sale_items** - Individual items in each sale

## Development Commands

### Backend
```bash
npm start          # Start production server
npm run dev        # Start development server with nodemon
npm run migrate    # Run database migrations
npm run seed       # Seed sample data
```

### Frontend
```bash
npm start          # Start development server
npm run build      # Build for production
npm test           # Run tests
```

## Project Structure

```
pos-system/
├── backend/
│   ├── config/           # Database and auth configuration
│   ├── controllers/      # Route handlers
│   ├── middleware/       # Authentication and authorization
│   ├── models/           # Database models (if using ORM)
│   ├── routes/           # API routes
│   ├── database/         # Migrations and seeders
│   └── uploads/          # File uploads directory
├── frontend/
│   ├── public/           # Static files
│   └── src/
│       ├── components/   # React components
│       ├── services/     # API services
│       └── utils/        # Utility functions
├── docker-compose.yml    # Docker configuration
└── README.md
```

## Deployment

### Using Docker
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Manual Deployment
1. Set `NODE_ENV=production` in backend .env
2. Update database credentials for production
3. Build frontend: `npm run build`
4. Serve frontend build files with nginx/apache
5. Start backend server: `npm start`

## Security Considerations

- Change default JWT secret in production
- Use environment variables for sensitive data
- Enable HTTPS in production
- Regular database backups
- Monitor API rate limits
- Update dependencies regularly

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues and questions:
1. Check the documentation
2. Search existing issues
3. Create a new issue with detailed information

## Changelog

### Version 1.0.0
- Initial release
- Multi-store support
- Role-based access control
- Complete POS functionality
- Inventory management
- Sales reporting