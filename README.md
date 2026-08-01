# Inventory Management System

A comprehensive inventory management system built with Spring Boot backend and HTML/CSS/JavaScript frontend.

## Features

### Core Features
- **Product Management**: Add, edit, delete, and search products
- **Stock Updates**: Real-time stock level management
- **Supplier Management**: Manage supplier information
- **Sales Reports**: Generate and view sales reports

### Intermediate Concepts
- **Transactions**: Track sales, purchases, returns, and adjustments
- **Search/Filter**: Advanced search and filtering capabilities
- **Data Tables**: Organized data display with sorting

### Extra Features
- **Barcode Scanner**: Scan or enter barcodes to quickly find products
- **Invoice Generation**: Create and print professional invoices
- **Low-Stock Alerts**: Automatic alerts for products running low on stock

## Technology Stack

### Backend
- Java 17
- Spring Boot 3.2.0
- Spring Security with JWT authentication
- Spring Data JPA
- MySQL 8.0

### Frontend
- HTML5
- CSS3 with modern styling
- Vanilla JavaScript
- Font Awesome for icons

## Prerequisites

- Java Development Kit (JDK) 17 or higher
- Maven 3.6 or higher
- MySQL Server 8.0 or higher
- A modern web browser

## Setup Instructions

### 1. Database Setup

1. Install MySQL Server if not already installed
2. Create a MySQL database user or use an existing one
3. Update the database credentials in `backend/src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/inventory_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=your_username
spring.datasource.password=your_password
```

### 2. Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Build the project using Maven:
```bash
mvn clean install
```

3. Run the Spring Boot application:
```bash
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

### 3. Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Open `login.html` in your web browser or use a local server:
```bash
# Using Python 3
python -m http.server 3000

# Or using Node.js http-server
npx http-server -p 3000
```

3. Access the application at `http://localhost:3000`

## Usage

### First Time Setup

1. Open the application in your browser
2. Click on "Register here" to create a new account
3. Fill in the registration form:
   - Full Name
   - Username
   - Email
   - Password (minimum 6 characters)
4. Click "Register" to create your account
5. You will be automatically logged in and redirected to the dashboard

### Dashboard

The dashboard provides an overview of your inventory:
- Total products count
- Total suppliers count
- Total transactions count
- Low stock items count
- Recent transactions table
- Low stock products table with alerts

### Product Management

1. Navigate to Products from the sidebar
2. **Add Product**: Click "Add Product" button and fill in the form
3. **Edit Product**: Click the edit icon on any product row
4. **Update Stock**: Click the boxes icon to quickly update stock levels
5. **Delete Product**: Click the trash icon to remove a product
6. **Search**: Use the search bar to find products by name, SKU, or barcode
7. **Filter**: Use the category dropdown to filter by category

### Supplier Management

1. Navigate to Suppliers from the sidebar
2. **Add Supplier**: Click "Add Supplier" and fill in supplier details
3. **Edit Supplier**: Click the edit icon to update supplier information
4. **Delete Supplier**: Click the trash icon to remove a supplier
5. **Search**: Use the search bar to find suppliers by name or contact person

### Transactions

1. Navigate to Transactions from the sidebar
2. **Add Transaction**: Click "Add Transaction" and select:
   - Product
   - Transaction type (Sale, Purchase, Return, Adjustment)
   - Quantity
   - Unit price
   - Notes (optional)
3. **Filter**: Use the type dropdown to filter transactions by type
4. **Delete**: Remove transactions using the trash icon

### Reports

1. Navigate to Reports from the sidebar
2. **Generate Report**: Select date range and click "Generate Report"
3. **View Statistics**: See total sales, transactions, items sold, and average sale
4. **Export**: Click "Export CSV" to download the report
5. **Inventory Summary**: View all products with their current stock and total value

### Barcode Scanner

1. Navigate to Barcode Scanner from the sidebar
2. **Scan**: Enter or scan a barcode in the input field
3. **Quick Actions**:
   - Quick Stock Update: Rapidly update stock levels
   - Quick Sale: Complete a sale transaction
   - View Full Details: Go to the product management page
4. **Scan History**: View recent scans (stored locally)

### Invoice Generation

1. Navigate to Invoices from the sidebar
2. **Create Invoice**:
   - Enter customer name and email
   - Add notes if needed
   - Click "Add Product" to add items
   - Select product and quantity
   - Add more products as needed
3. **Generate**: Click "Generate Invoice" to preview
4. **Print/Download**: Print the invoice or download as text file

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user

### Products
- `GET /api/products` - Get all products
- `GET /api/products/{id}` - Get product by ID
- `GET /api/products/sku/{sku}` - Get product by SKU
- `GET /api/products/barcode/{barcode}` - Get product by barcode
- `GET /api/products/search?keyword={keyword}` - Search products
- `GET /api/products/low-stock` - Get low stock products
- `GET /api/products/category/{category}` - Get products by category
- `POST /api/products` - Create new product
- `PUT /api/products/{id}` - Update product
- `PATCH /api/products/{id}/stock?quantity={quantity}` - Update stock
- `DELETE /api/products/{id}` - Delete product

### Suppliers
- `GET /api/suppliers` - Get all suppliers
- `GET /api/suppliers/{id}` - Get supplier by ID
- `GET /api/suppliers/search?keyword={keyword}` - Search suppliers
- `POST /api/suppliers` - Create new supplier
- `PUT /api/suppliers/{id}` - Update supplier
- `DELETE /api/suppliers/{id}` - Delete supplier

### Transactions
- `GET /api/transactions` - Get all transactions
- `GET /api/transactions/{id}` - Get transaction by ID
- `GET /api/transactions/product/{productId}` - Get transactions by product
- `GET /api/transactions/type/{type}` - Get transactions by type
- `GET /api/transactions/recent` - Get recent transactions
- `GET /api/transactions/sales` - Get sales by date range
- `POST /api/transactions` - Create new transaction
- `DELETE /api/transactions/{id}` - Delete transaction

## Security

The application uses JWT (JSON Web Token) for authentication:
- Tokens are generated upon login/registration
- Tokens are stored in localStorage
- All API calls include the token in the Authorization header
- Tokens expire after 24 hours

## Database Schema

### Users
- id (Primary Key)
- username (Unique)
- email (Unique)
- password (Hashed)
- full_name
- created_at
- updated_at

### Products
- id (Primary Key)
- name
- sku (Unique)
- barcode (Unique)
- description
- category
- quantity_in_stock
- reorder_level
- unit_price
- supplier_id (Foreign Key)
- created_at
- updated_at

### Suppliers
- id (Primary Key)
- name
- contact_person
- email
- phone
- address
- created_at
- updated_at

### Transactions
- id (Primary Key)
- product_id (Foreign Key)
- product_name
- type (SALE, PURCHASE, RETURN, ADJUSTMENT)
- quantity
- unit_price
- total_price
- notes
- created_at

## Troubleshooting

### Backend won't start
- Ensure MySQL is running
- Check database credentials in application.properties
- Verify port 8080 is not in use

### Frontend can't connect to backend
- Ensure backend is running on http://localhost:8080
- Check CORS configuration in SecurityConfig.java
- Verify API_BASE_URL in JavaScript files

### Login/Registration not working
- Check browser console for errors
- Verify backend is running
- Check network tab in browser developer tools

## Project Structure

```
inventory-management-system/
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/
│   │   │   │       └── inventory/
│   │   │   │           ├── config/
│   │   │   │           ├── controller/
│   │   │   │           ├── dto/
│   │   │   │           ├── entity/
│   │   │   │           ├── repository/
│   │   │   │           ├── security/
│   │   │   │           └── service/
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/
│   └── pom.xml
└── frontend/
    ├── css/
    │   └── styles.css
    ├── js/
    │   ├── auth.js
    │   ├── dashboard.js
    │   ├── products.js
    │   ├── suppliers.js
    │   ├── transactions.js
    │   ├── reports.js
    │   ├── scanner.js
    │   └── invoices.js
    ├── dashboard.html
    ├── login.html
    ├── register.html
    ├── products.html
    ├── suppliers.html
    ├── transactions.html
    ├── reports.html
    ├── scanner.html
    └── invoices.html
```

## License

This project is for educational purposes.

## Support

For issues or questions, please refer to the troubleshooting section or check the browser console for error messages.
