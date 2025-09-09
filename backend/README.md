# MegaMart Backend (Node + Express + MySQL)

## Setup
1. Create `.env` in `backend/` based on the example:
```
PORT=4000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=megamart
JWT_SECRET=replace_with_strong_secret

# Default admin (optional)
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin123
```

2. Create database and tables:
```
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS megamart;"
mysql -u root -p megamart < sql/schema.sql
```

3. Install and run:
```
cd backend
npm install
npm run dev
```

## API
- GET `/api/health`
- POST `/api/auth/register`
- POST `/api/auth/login`
- GET `/api/auth/me` (Authorization: Bearer <token>)
- GET `/api/products`
- GET `/api/products/:id`
