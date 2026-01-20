# E-Commerce Backend API

A complete Node.js backend for a women's fashion e-commerce platform with COD (Cash on Delivery) support, built with Express.js and MongoDB.

## Features

✅ **Authentication**
- Email/Mobile OTP-based registration and login
- JWT authentication
- Password reset functionality
- Guest checkout support

✅ **Product Catalog**
- Hierarchical categories
- Flexible attribute system (Fabric, Color, Size, Occasion, etc.)
- Product variants (Size × Color combinations)
- SKU-level inventory management
- Advanced filtering and search

✅ **Shopping Cart**
- Guest and logged-in user support
- Real-time price snapshots
- Stock validation

✅ **Order Management**
- COD payment method
- Order status tracking (placed → confirmed → packed → shipped → delivered)
- Order cancellation and returns
- Inventory auto-update on orders

✅ **Address Management**
- Multiple addresses per user
- Default address selection

✅ **Admin Panel**
- Order management
- Inventory updates with audit logs
- Dashboard statistics
- Product/Category/Brand CRUD

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: express-validator
- **Security**: bcryptjs for password hashing

## Installation

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas)

### Steps

1. **Clone or navigate to the project**
   ```bash
   cd ecommerce-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env   # Windows
   cp .env.example .env     # Mac/Linux
   ```

   Update `.env` with your configuration:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/ecommerce
   JWT_SECRET=your_super_secret_jwt_key_change_this
   JWT_EXPIRE=7d
   OTP_EXPIRY_MINUTES=10
   ```

4. **Start MongoDB**
   
   Make sure MongoDB is running on your system:
   ```bash
   # Windows (if installed as service)
   net start MongoDB

   # Mac
   brew services start mongodb-community

   # Linux
   sudo systemctl start mongod
   ```

5. **Run the server**
   
   Development mode (with auto-reload):
   ```bash
   npm run dev
   ```

   Production mode:
   ```bash
   npm start
   ```

6. **Verify server is running**
   ```bash
   curl http://localhost:5000/health
   ```

   Expected response:
   ```json
   {
     "success": true,
     "message": "Server is running",
     "timestamp": "2026-01-20T..."
   }
   ```

## API Documentation

Complete API documentation with cURL examples is available in:
- **[API_DOCUMENTATION.md](../../../.gemini/antigravity/brain/8d4eb5ea-5f62-4937-a410-e54db5c0f1c5/API_DOCUMENTATION.md)**

### Quick Start - Testing APIs

1. **Create an admin user** (manually in MongoDB or via registration + update role)
   ```javascript
   // In MongoDB Compass or mongosh
   db.users.updateOne(
     { email: "admin@example.com" },
     { $set: { role: "admin" } }
   )
   ```

2. **Register a user**
   ```bash
   curl -X POST http://localhost:5000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "email": "user@example.com",
       "password": "password123",
       "firstName": "John",
       "lastName": "Doe"
     }'
   ```

3. **Check console for OTP** (email service is mocked)
   ```
   📧 ===== EMAIL SENT =====
   To: user@example.com
   Subject: Verify Your Email - OTP
   Text: Your OTP for registration is: 123456
   ```

4. **Verify OTP and get JWT token**
   ```bash
   curl -X POST http://localhost:5000/api/auth/verify-otp \
     -H "Content-Type: application/json" \
     -d '{
       "identifier": "user@example.com",
       "identifierType": "email",
       "otp": "123456",
       "purpose": "registration"
     }'
   ```

5. **Use the token for authenticated requests**
   ```bash
   curl -X GET http://localhost:5000/api/auth/profile \
     -H "Authorization: Bearer YOUR_JWT_TOKEN"
   ```

## Project Structure

```
ecommerce-backend/
├── src/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── models/                  # Mongoose schemas (13 models)
│   ├── middleware/              # Auth, admin, error handler, validator
│   ├── routes/                  # API routes (9 route files)
│   ├── controllers/             # Business logic (9 controllers)
│   ├── utils/                   # Helper functions (OTP, email, JWT)
│   └── app.js                   # Express app setup
├── .env                         # Environment variables
├── .env.example                 # Environment template
├── package.json                 # Dependencies
├── server.js                    # Entry point
└── README.md                    # This file
```

## API Endpoints Summary

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/verify-otp` - Verify OTP
- `POST /api/auth/login` - Login
- `POST /api/auth/forgot-password` - Forgot password
- `POST /api/auth/reset-password` - Reset password
- `GET /api/auth/profile` - Get profile (protected)

### Categories
- `POST /api/categories` - Create (admin)
- `GET /api/categories` - Get all
- `GET /api/categories/:id` - Get by ID
- `PUT /api/categories/:id` - Update (admin)
- `DELETE /api/categories/:id` - Delete (admin)

### Attributes
- `POST /api/attributes` - Create (admin)
- `POST /api/attributes/:id/values` - Add value (admin)
- `GET /api/attributes` - Get all with values

### Brands
- `POST /api/brands` - Create (admin)
- `GET /api/brands` - Get all
- `PUT /api/brands/:id` - Update (admin)
- `DELETE /api/brands/:id` - Delete (admin)

### Products
- `POST /api/products` - Create with variants (admin)
- `GET /api/products` - Get all (with filters)
- `GET /api/products/:id` - Get by ID with variants
- `GET /api/products/search?q=query` - Search
- `PUT /api/products/:id` - Update (admin)
- `DELETE /api/products/:id` - Delete (admin)

### Cart
- `POST /api/cart/add` - Add to cart
- `PUT /api/cart/update` - Update quantity
- `DELETE /api/cart/remove/:variantId` - Remove item
- `GET /api/cart` - Get cart
- `DELETE /api/cart/clear` - Clear cart

### Orders
- `POST /api/orders` - Create order (COD)
- `GET /api/orders/my-orders` - Get user orders (protected)
- `GET /api/orders/:id` - Get order by ID
- `POST /api/orders/:id/cancel` - Cancel order (protected)
- `POST /api/orders/:id/return` - Return order (protected)
- `PUT /api/orders/:id/status` - Update status (admin)

### Addresses
- `POST /api/addresses` - Add address (protected)
- `GET /api/addresses` - Get all addresses (protected)
- `PUT /api/addresses/:id` - Update (protected)
- `DELETE /api/addresses/:id` - Delete (protected)
- `PUT /api/addresses/:id/set-default` - Set default (protected)

### Admin
- `GET /api/admin/orders` - Get all orders
- `PUT /api/admin/inventory` - Update inventory
- `GET /api/admin/inventory-logs` - Get logs
- `GET /api/admin/dashboard` - Dashboard stats

## Database Schema

The application uses 13 MongoDB collections:
- `users` - User accounts
- `otps` - OTP verification
- `addresses` - Delivery addresses
- `categories` - Product categories
- `attributes` - Product attributes (Color, Size, etc.)
- `attributevalues` - Attribute values
- `brands` - Product brands
- `products` - Product catalog
- `productvariants` - SKU-level variants
- `carts` - Shopping carts
- `orders` - Order records
- `wishlists` - User wishlists
- `inventorylogs` - Inventory audit trail

Detailed schema documentation: [database_schema.md](../../../.gemini/antigravity/brain/8d4eb5ea-5f62-4937-a410-e54db5c0f1c5/database_schema.md)

## Development Notes

### OTP System
- OTPs are logged to console (email service is mocked)
- In production, integrate with SendGrid, AWS SES, or similar
- OTPs expire after 10 minutes (configurable)

### Image Uploads
- Currently stores image URLs as strings
- In production, integrate with AWS S3, Cloudinary, etc.

### Guest Checkout
- Uses `sessionId` (UUID) for guest carts
- Guest carts expire after 30 days (TTL index)

### COD Payment
- All orders default to COD
- Payment status updated to "paid" when order is delivered

## Security Considerations

⚠️ **Before deploying to production:**

1. Change `JWT_SECRET` to a strong random string
2. Enable HTTPS
3. Add rate limiting (e.g., express-rate-limit)
4. Add security headers (e.g., helmet)
5. Implement proper logging
6. Set up monitoring and alerts
7. Configure CORS properly for your frontend domain
8. Use environment-specific configurations

## License

ISC

## Support

For issues or questions, please check the API documentation or create an issue in the repository.
