# PalateCode PostgreSQL Conversion Guide

## Overview

PalateCode has been successfully converted from **MongoDB + Mongoose** to **PostgreSQL + Drizzle ORM**. This guide explains the changes and how to set up your database.

## What Changed

### Database Layer
- **Before**: MongoDB (document-based) with Mongoose ODM
- **After**: PostgreSQL (relational) with Drizzle ORM

### Key Benefits
✅ **Type Safety**: Full end-to-end TypeScript types
✅ **Performance**: Optimized queries with proper indexing
✅ **Reliability**: ACID transactions and data integrity
✅ **Migration**: Drizzle migrations for version control
✅ **Simplicity**: Zero-runtime dependencies

## Installation & Setup

### Step 1: Install PostgreSQL

**macOS (Homebrew)**:
```bash
brew install postgresql@15
brew services start postgresql@15
```

**Ubuntu/Debian**:
```bash
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Windows**:
Download and install from [postgresql.org](https://www.postgresql.org/download/windows/)

### Step 2: Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE palatecode OWNER postgres;
\q
```

### Step 3: Update Environment

Edit `.env`:
```env
# PostgreSQL Connection
DATABASE_URL=postgresql://postgres:password@localhost:5432/palatecode

# Other configs (Firebase, JWT, etc.) remain the same
JWT_SECRET=palatecode-secret-key-2024-super-secure
NEXT_PUBLIC_BASE_URL=http://localhost:4000
```

### Step 4: Install Dependencies

```bash
bun install
```

### Step 5: Run Migrations

```bash
# Generate migration files (if modified schema)
bun run db:generate

# Run migrations
bun run db:migrate
```

## Database Schema

### Tables (8)

1. **users** - Platform users (owners, admins)
2. **restaurants** - Restaurant information
3. **categories** - Menu categories  
4. **menu_items** - Individual menu items
5. **customers** - Customer data & CRM
6. **tables** - Restaurant tables with QR codes
7. **orders** - Customer orders
8. **order_items** - Order line items

### Key Features

✅ **Unique Constraints**:
- Users: `phone` (unique)
- Restaurants: `slug` (unique)
- Customers: `(restaurantId, phone)` compound unique
- Tables: `(restaurantId, tableNumber)` compound unique

✅ **Indexes for Performance**:
- All foreign key columns indexed
- Query optimization indexes on common filters
- Composite indexes for multi-column searches

✅ **Relationships**:
- Users → Restaurants (1:M)
- Restaurants → Categories, Tables, Customers, Orders (1:M)
- Categories → Menu Items (1:M)
- Customers → Orders (1:M)
- Orders → Order Items (1:M)
- Menu Items → Order Items (1:M)

## API Routes (Updated)

All API routes now use Drizzle ORM:

### Authentication
- `POST /api/auth/login` - Owner/Admin login
- `POST /api/auth/customer` - Customer login

### Restaurants
- `GET /api/restaurants` - Get restaurant by slug/id
- `GET/POST /api/admin/restaurants` - Admin restaurant management
- `PUT/DELETE /api/admin/restaurants/[id]` - Modify/delete restaurant

### Menu
- `GET/POST /api/menu` - Menu items CRUD
- `GET/PUT/DELETE /api/menu/[id]` - Individual item management
- `GET/POST /api/menu/categories` - Categories CRUD
- `GET/PUT/DELETE /api/menu/categories/[id]` - Individual category management

### Orders
- `GET/POST /api/orders` - Order management
- `GET/PUT /api/orders/[id]` - Individual order management

### Customers
- `GET /api/customers` - Customer list & CRM

### Tables
- `GET/POST /api/tables` - Table management
- `GET/PUT/DELETE /api/tables/[id]` - Individual table management

## Development

### Run Development Server
```bash
bun run dev
```

Server runs on `http://localhost:4000`

### Type Checking
```bash
bun run typecheck
```

### Drizzle Studio (Optional)
Visual database browser:
```bash
bun run db:studio
```

## Production Deployment

### Using Neon (Recommended)

1. Create account at [neon.tech](https://neon.tech)
2. Create database
3. Copy connection string to `.env.production`:
   ```
   DATABASE_URL=postgresql://user:password@...
   ```

### Using Vercel

1. Deploy with `bun run build && bun start`
2. Set `DATABASE_URL` in Vercel environment variables
3. Run migrations in production (once):
   ```bash
   bun run db:migrate
   ```

## Migration from MongoDB (If Needed)

If you have existing MongoDB data:

1. Export data to JSON
2. Write TypeScript migration script
3. Transform and insert into PostgreSQL tables

Example:
```typescript
// scripts/migrate-data.ts
import { db } from '@/lib/db';
import { restaurants, customers, orders } from '@/lib/schema';

// Read MongoDB JSON exports
// Transform and insert using Drizzle

await db.insert(restaurants).values([...]);
```

## Troubleshooting

### Connection Error
```
Error: ECONNREFUSED 127.0.0.1:5432
```
**Fix**: Ensure PostgreSQL is running:
```bash
# macOS
brew services start postgresql@15

# Linux
sudo systemctl start postgresql

# Windows: Start from Services app
```

### Unique Constraint Violation
```
Error: duplicate key value violates unique constraint
```
**Fix**: Data integrity issue. Check for duplicate values:
```sql
SELECT phone, COUNT(*) FROM users GROUP BY phone HAVING COUNT(*) > 1;
```

### Type Errors
```
Type 'string' is not assignable to type '...'
```
**Fix**: Ensure all numeric IDs are parsed:
```typescript
const id = parseInt(idParam); // Convert string to number
```

## Drizzle Features Used

1. **Query Builder**: Type-safe queries
   ```typescript
   await db.query.users.findFirst({ where: eq(users.phone, phone) });
   ```

2. **Relationships**: Eager loading
   ```typescript
   const order = await db.query.orders.findFirst({
     with: { customer: true, items: true }
   });
   ```

3. **Types**: Full TypeScript inference
   ```typescript
   type User = typeof users.$inferSelect;
   type NewUser = typeof users.$inferInsert;
   ```

4. **Indexes**: Automatic index creation
5. **Migrations**: SQL migration files for version control

## Next Steps

1. ✅ Install PostgreSQL
2. ✅ Create database
3. ✅ Run migrations
4. ✅ Start development server
5. ✅ Test all API endpoints
6. ✅ Deploy to production

## Support

For Drizzle ORM documentation: https://orm.drizzle.team/
For PostgreSQL docs: https://www.postgresql.org/docs/

---

**PalateCode is now running on PostgreSQL!** 🎉