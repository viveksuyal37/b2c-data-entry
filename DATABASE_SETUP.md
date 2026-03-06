# Database Setup Guide

This project uses TypeORM with PostgreSQL for database management.

## Prerequisites

- Docker and Docker Compose installed
- Node.js installed

## Getting Started

### 1. Start PostgreSQL

Start the PostgreSQL database using Docker Compose:

```bash
docker-compose up -d
```

This will start a PostgreSQL instance on `localhost:5432` with:
- Username: `postgres`
- Password: `postgres`
- Database: `b2c_db`

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Variables

Create a `.env.local` file in the root directory (it's already in .gitignore):

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=b2c_db
DB_SSL=false
NODE_ENV=development
```

### 4. Run the Application

```bash
npm run dev
```

The database connection will be automatically initialized when you make your first API request.

## TypeORM Commands

### Generate a Migration

After modifying entities, generate a migration:

```bash
npm run migration:generate -- migrations/YourMigrationName
```

### Run Migrations

Apply pending migrations:

```bash
npm run migration:run
```

### Revert Migration

Revert the last executed migration:

```bash
npm run migration:revert
```

## Project Structure

```
├── entities/           # TypeORM entity definitions
│   └── User.ts        # Example User entity
├── lib/
│   └── db/            # Database configuration
│       ├── data-source.ts
│       └── index.ts
├── migrations/        # Database migrations
├── app/
│   └── api/          # API routes
│       └── users/    # Example user CRUD endpoints
└── docker-compose.yml # PostgreSQL container setup
```

## Creating Entities

Create new entities in the `entities/` folder:

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity("table_name")
export class EntityName {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", length: 255 })
  name!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
```

## Using TypeORM in API Routes

Example API route using TypeORM:

```typescript
import { NextResponse } from "next/server";
import { getDataSource } from "@/lib/db";
import { User } from "@/entities/User";

export async function GET() {
  const dataSource = await getDataSource();
  const userRepository = dataSource.getRepository(User);
  
  const users = await userRepository.find();
  return NextResponse.json(users);
}
```

## Example API Endpoints

The project includes example CRUD endpoints for users:

- `GET /api/users` - Get all users
- `POST /api/users` - Create a new user
- `GET /api/users/[id]` - Get user by ID
- `PUT /api/users/[id]` - Update user
- `DELETE /api/users/[id]` - Delete user

## Database Management

### View Database Logs

```bash
docker-compose logs -f postgres
```

### Access PostgreSQL CLI

```bash
docker exec -it b2c-postgres psql -U postgres -d b2c_db
```

### Stop Database

```bash
docker-compose down
```

### Stop and Remove Data

```bash
docker-compose down -v
```

## Production Considerations

1. **Synchronize**: Set to `false` in production - use migrations instead
2. **Password Hashing**: Always hash passwords before storing (use bcrypt)
3. **Environment Variables**: Use secure secrets in production
4. **SSL**: Enable SSL for production database connections
5. **Connection Pooling**: Configure appropriate pool sizes for your workload

## Troubleshooting

### Database Connection Error

If you get a connection error:
1. Ensure Docker container is running: `docker ps`
2. Check environment variables in `.env.local`
3. Verify PostgreSQL is accessible: `docker-compose logs postgres`

### Migration Issues

If migrations fail:
1. Check your entity definitions
2. Verify database connection
3. Review migration files for errors
4. Revert and regenerate if needed

## Resources

- [TypeORM Documentation](https://typeorm.io/)
- [Next.js Documentation](https://nextjs.org/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

