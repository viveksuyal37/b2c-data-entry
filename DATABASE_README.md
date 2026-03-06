# 🗄️ Database Configuration - TypeORM + PostgreSQL

Complete TypeORM setup for Next.js with PostgreSQL, configured and ready to use!

---

## 📚 Documentation Index

- **[QUICKSTART.md](./QUICKSTART.md)** - Get started in 3 steps (START HERE!)
- **[SETUP_SUMMARY.md](./SETUP_SUMMARY.md)** - Overview of everything configured
- **[DATABASE_SETUP.md](./DATABASE_SETUP.md)** - Detailed setup and usage guide
- **[migrations/README.md](./migrations/README.md)** - Migration guide for production

---

## ⚡ Quick Start (TL;DR)

```bash
# 1. Install dependencies
npm install

# 2. Start PostgreSQL
docker-compose up -d

# 3. Create environment file
# Copy env.example to .env.local and adjust if needed

# 4. Run your app
npm run dev

# 5. Test it works
curl http://localhost:3001/api/health
```

---

## 🎯 What You Get

### ✅ Complete Setup
- PostgreSQL 15 running in Docker
- TypeORM fully configured for Next.js
- Example CRUD API endpoints
- Entity definitions with decorators
- Repository pattern implementation
- Health check endpoint
- Migration support
- Complete TypeScript support

### ✅ Ready-to-Use Examples
- **User Entity** with full CRUD operations
- **API Routes** demonstrating best practices
- **Repository Pattern** for clean code
- **Database Connection** with singleton pattern

### ✅ Production-Ready Features
- Environment-based configuration
- Connection pooling
- Error handling
- Health checks
- Migration system
- SSL support (configurable)

---

## 📦 Dependencies Installed

```json
{
  "typeorm": "^0.3.20",
  "pg": "^8.13.1",
  "reflect-metadata": "^0.2.2",
  "@types/pg": "^8.11.10",
  "dotenv": "^16.4.7",
  "ts-node": "^10.9.2"
}
```

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────┐
│           Next.js Application               │
│                                             │
│  ┌─────────────────────────────────────┐  │
│  │       API Routes                    │  │
│  │  /api/users, /api/health            │  │
│  └──────────────┬──────────────────────┘  │
│                 │                          │
│  ┌──────────────▼──────────────────────┐  │
│  │     Repository Layer (Optional)     │  │
│  │  UserRepository, ProductRepository  │  │
│  └──────────────┬──────────────────────┘  │
│                 │                          │
│  ┌──────────────▼──────────────────────┐  │
│  │       TypeORM DataSource            │  │
│  │     (Singleton Connection)          │  │
│  └──────────────┬──────────────────────┘  │
│                 │                          │
│  ┌──────────────▼──────────────────────┐  │
│  │         Entity Definitions          │  │
│  │      User, Product, Order...        │  │
│  └──────────────┬──────────────────────┘  │
└─────────────────┼───────────────────────────┘
                  │
                  ▼
         ┌────────────────┐
         │   PostgreSQL   │
         │   (Docker)     │
         └────────────────┘
```

---

## 🗂️ File Structure

```
b2c-entry/
│
├── 📁 app/api/
│   ├── health/route.ts        # Database health check
│   └── users/
│       ├── route.ts           # User list & create
│       └── [id]/route.ts      # User get/update/delete
│
├── 📁 entities/
│   ├── User.ts                # User entity definition
│   └── index.ts               # Export all entities
│
├── 📁 lib/db/
│   ├── data-source.ts         # TypeORM configuration
│   ├── index.ts               # Connection singleton
│   └── repositories/
│       └── userRepository.ts  # User data access
│
├── 📁 migrations/
│   └── README.md              # Migration guide
│
├── 📄 docker-compose.yml      # PostgreSQL container
├── 📄 typeorm.config.ts       # CLI configuration
├── 📄 env.example             # Environment template
│
└── 📚 Documentation/
    ├── QUICKSTART.md          # Quick start guide
    ├── SETUP_SUMMARY.md       # Configuration summary
    ├── DATABASE_SETUP.md      # Detailed guide
    └── DATABASE_README.md     # This file
```

---

## 🔧 Configuration Files

### 1. TypeORM DataSource (`lib/db/data-source.ts`)
Main database configuration with environment variables.

### 2. Connection Manager (`lib/db/index.ts`)
Singleton pattern ensuring one database connection.

### 3. TypeORM CLI Config (`typeorm.config.ts`)
Configuration for running migrations via CLI.

### 4. Docker Compose (`docker-compose.yml`)
PostgreSQL container definition.

---

## 🚀 Usage Patterns

### Pattern 1: Direct Repository Access
```typescript
import { getDataSource } from "@/lib/db";
import { User } from "@/entities/User";

export async function GET() {
  const dataSource = await getDataSource();
  const userRepo = dataSource.getRepository(User);
  const users = await userRepo.find();
  return NextResponse.json(users);
}
```

### Pattern 2: Custom Repository (Recommended)
```typescript
import { UserRepository } from "@/lib/db/repositories/userRepository";

export async function GET() {
  const users = await UserRepository.findAll();
  return NextResponse.json(users);
}
```

### Pattern 3: With Error Handling
```typescript
export async function GET() {
  try {
    const dataSource = await getDataSource();
    const userRepo = dataSource.getRepository(User);
    const users = await userRepo.find();
    return NextResponse.json(users, { status: 200 });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}
```

---

## 🎨 Creating New Features

### Step 1: Create Entity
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

### Step 2: Export Entity
```typescript
// entities/index.ts
export { User } from "./User";
export { Product } from "./Product";
```

### Step 3: Create Repository (Optional)
```typescript
// lib/db/repositories/productRepository.ts
import { getDataSource } from "../index";
import { Product } from "@/entities/Product";

export class ProductRepository {
  static async findAll() {
    const dataSource = await getDataSource();
    return dataSource.getRepository(Product).find();
  }
}
```

### Step 4: Create API Route
```typescript
// app/api/products/route.ts
import { NextResponse } from "next/server";
import { ProductRepository } from "@/lib/db/repositories/productRepository";

export async function GET() {
  const products = await ProductRepository.findAll();
  return NextResponse.json(products);
}
```

---

## 🔐 Security Checklist

- [x] `.env.local` is gitignored
- [ ] Hash passwords before storing (implement bcrypt)
- [ ] Validate all user input
- [ ] Use parameterized queries (TypeORM does this)
- [ ] Enable SSL in production
- [ ] Set `synchronize: false` in production
- [ ] Implement rate limiting on API routes
- [ ] Add authentication/authorization
- [ ] Sanitize error messages (don't expose stack traces)
- [ ] Use prepared statements (TypeORM default)

---

## 📊 Available Scripts

```bash
# Development
npm run dev              # Start Next.js dev server

# Database
docker-compose up -d     # Start PostgreSQL
docker-compose down      # Stop PostgreSQL
docker-compose logs -f   # View logs

# Migrations
npm run migration:generate -- migrations/Name  # Generate migration
npm run migration:run                          # Run migrations
npm run migration:revert                       # Revert last migration

# TypeORM CLI
npm run typeorm -- --help  # See all TypeORM commands
```

---

## 🧪 Testing Your Setup

### 1. Health Check
```bash
curl http://localhost:3001/api/health
```

Expected:
```json
{
  "status": "healthy",
  "database": "connected",
  "timestamp": "2024-11-14T..."
}
```

### 2. Create User
```bash
curl -X POST http://localhost:3001/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com"}'
```

### 3. Get Users
```bash
curl http://localhost:3001/api/users
```

### 4. Database Access
```bash
docker exec -it b2c-postgres psql -U postgres -d b2c_db

# Then in psql:
\dt              # List tables
\d users         # Describe users table
SELECT * FROM users;
```

---

## 🐛 Troubleshooting

### Database won't connect
1. Check Docker: `docker ps`
2. View logs: `docker-compose logs postgres`
3. Verify `.env.local` exists and has correct values
4. Ensure port 5432 isn't used by another process

### TypeORM decorators not working
1. Check `tsconfig.json` has `experimentalDecorators: true`
2. Import `reflect-metadata` in your code
3. Restart your dev server

### Linter errors
- Run `npm install` to install TypeORM packages
- Restart TypeScript server in your IDE

### Can't generate migrations
1. Ensure database is running
2. Check `typeorm.config.ts` paths
3. Verify entities have decorators
4. Try absolute paths in config

---

## 📈 Performance Tips

1. **Use indexes** on frequently queried columns
2. **Select specific fields** instead of `find()`
3. **Use connection pooling** (already configured)
4. **Implement caching** for read-heavy operations
5. **Use query builder** for complex queries
6. **Enable query logging** only in development
7. **Batch operations** when possible

---

## 🚀 Production Deployment

### Pre-deployment Checklist
- [ ] Set `synchronize: false` in data-source.ts
- [ ] Generate all necessary migrations
- [ ] Test migrations on staging database
- [ ] Enable SSL for database connection
- [ ] Use strong database password
- [ ] Set up database backups
- [ ] Configure connection pooling
- [ ] Set up monitoring/logging
- [ ] Test error handling
- [ ] Review security practices

### Environment Variables (Production)
```env
DB_HOST=your-db-host.com
DB_PORT=5432
DB_USERNAME=your_user
DB_PASSWORD=strong_random_password
DB_DATABASE=production_db
DB_SSL=true
NODE_ENV=production
```

### Deployment Steps
1. Run migrations: `npm run migration:run`
2. Build application: `npm run build`
3. Start application: `npm run start`

---

## 🎓 Learning Resources

- **TypeORM Docs**: https://typeorm.io/
- **PostgreSQL Docs**: https://www.postgresql.org/docs/
- **Next.js Docs**: https://nextjs.org/docs
- **Repository Pattern**: https://typeorm.io/custom-repository

---

## 🤝 Contributing

When adding new features:
1. Create entity in `entities/`
2. Export in `entities/index.ts`
3. Create repository in `lib/db/repositories/`
4. Create API routes in `app/api/`
5. Document in code comments
6. Update this README if needed

---

## 📞 Support

- Check documentation files in this project
- Review TypeORM official docs
- Check PostgreSQL logs for database issues
- Review Next.js docs for API route issues

---

## ✨ What's Next?

Now that your database is configured, you can:

1. **Create your domain entities** (Product, Order, etc.)
2. **Build API endpoints** for your business logic
3. **Implement authentication** using your User entity
4. **Add validation** using class-validator
5. **Set up migrations** for production
6. **Add relationships** between entities
7. **Implement advanced queries** with QueryBuilder
8. **Add caching** for performance
9. **Set up testing** for your database layer
10. **Deploy to production** following best practices

---

## 🎉 You're All Set!

Your TypeORM + PostgreSQL setup is complete and ready to use. Start building your application!

**Need help?** Check the other documentation files:
- Quick start: `QUICKSTART.md`
- Full guide: `DATABASE_SETUP.md`
- Migrations: `migrations/README.md`

Happy coding! 🚀

