# Quick Start Guide - TypeORM with Next.js

## 🚀 Quick Setup (3 Steps)

### 1. Install Dependencies
```bash
npm install
```

### 2. Start PostgreSQL
```bash
docker-compose up -d
```

### 3. Run the Application
```bash
npm run dev
```

That's it! Your database is configured and ready to use.

## 🧪 Test the Setup

### Check Database Health
Open your browser or use curl:
```bash
curl http://localhost:3001/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "database": "connected",
  "timestamp": "2024-11-14T..."
}
```

### Test CRUD Operations

**Create a User:**
```bash
curl -X POST http://localhost:3001/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com"}'
```

**Get All Users:**
```bash
curl http://localhost:3001/api/users
```

**Get User by ID:**
```bash
curl http://localhost:3001/api/users/{user-id}
```

**Update User:**
```bash
curl -X PUT http://localhost:3001/api/users/{user-id} \
  -H "Content-Type: application/json" \
  -d '{"name": "Jane Doe"}'
```

**Delete User:**
```bash
curl -X DELETE http://localhost:3001/api/users/{user-id}
```

## 📁 What Was Created?

### Database Configuration
- `lib/db/data-source.ts` - TypeORM DataSource configuration
- `lib/db/index.ts` - Database connection singleton
- `docker-compose.yml` - PostgreSQL container setup

### Entities
- `entities/User.ts` - Example User entity
- `entities/index.ts` - Entity exports

### API Routes
- `app/api/health/route.ts` - Health check endpoint
- `app/api/users/route.ts` - User CRUD (GET, POST)
- `app/api/users/[id]/route.ts` - User by ID (GET, PUT, DELETE)

### Repositories (Optional Pattern)
- `lib/db/repositories/userRepository.ts` - User repository with helper methods

### Configuration Files
- `typeorm.config.ts` - TypeORM CLI configuration
- `tsconfig.json` - Updated with decorator support
- `package.json` - Added TypeORM dependencies and scripts

## 🛠 Common Operations

### Create a New Entity

1. Create file in `entities/` folder:
```typescript
// entities/Product.ts
import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity("products")
export class Product {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column()
  name!: string;

  @Column("decimal", { precision: 10, scale: 2 })
  price!: number;
}
```

2. Export it in `entities/index.ts`:
```typescript
export { Product } from "./Product";
```

### Use in API Route

```typescript
import { NextResponse } from "next/server";
import { getDataSource } from "@/lib/db";
import { Product } from "@/entities/Product";

export async function GET() {
  const dataSource = await getDataSource();
  const productRepo = dataSource.getRepository(Product);
  const products = await productRepo.find();
  return NextResponse.json(products);
}
```

### Working with Relationships

```typescript
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany } from "typeorm";

@Entity("orders")
export class Order {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @ManyToOne(() => User, (user) => user.orders)
  user!: User;

  @OneToMany(() => OrderItem, (item) => item.order)
  items!: OrderItem[];
}
```

## 🔧 Environment Variables

Create `.env.local` file (already gitignored):
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=b2c_db
DB_SSL=false
NODE_ENV=development
```

## 📊 Database Commands

```bash
# View logs
docker-compose logs -f postgres

# Access PostgreSQL CLI
docker exec -it b2c-postgres psql -U postgres -d b2c_db

# Stop database
docker-compose down

# Stop and remove all data
docker-compose down -v

# Restart database
docker-compose restart
```

## 🔄 Migrations (Production Use)

```bash
# Generate migration from entity changes
npm run migration:generate -- migrations/AddUserTable

# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

## 💡 Pro Tips

1. **Use Repository Pattern**: Create repositories in `lib/db/repositories/` for cleaner code
2. **Disable Synchronize in Production**: Set `synchronize: false` and use migrations
3. **Hash Passwords**: Always hash passwords before storing (use bcrypt)
4. **Use Transactions**: For operations that modify multiple tables
5. **Add Indexes**: For frequently queried columns

## 📚 Next Steps

- Read `DATABASE_SETUP.md` for detailed documentation
- Create your own entities for your business logic
- Add validation using class-validator
- Implement authentication
- Add more complex relationships
- Set up migrations for production

## ❓ Troubleshooting

**Database connection error?**
- Check if Docker container is running: `docker ps`
- Verify `.env.local` settings

**TypeORM decorators not working?**
- Ensure `tsconfig.json` has `experimentalDecorators: true`

**Migration issues?**
- Check entity definitions
- Verify database connection
- Review migration files

## 🎉 You're Ready!

Your TypeORM setup is complete. Start building your application!

For detailed documentation, see `DATABASE_SETUP.md`

