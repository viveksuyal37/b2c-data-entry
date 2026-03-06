import { User } from "@/entities/user.entity";
import { AppDataSource } from "@/lib/db/data-source";
import * as bcrypt from "bcrypt";

const seedUsers = [
  {
    name: "John Doe",
    email: "john.doe@example.com",
    password: "password123",
    isActive: true,
  },
  {
    name: "Jane Smith",
    email: "jane.smith@example.com",
    password: "password123",
    isActive: true,
  },
  {
    name: "Admin User",
    email: "admin@example.com",
    password: "admin123",
    isActive: true,
  },
  {
    name: "Test User",
    email: "test@example.com",
    password: "test123",
    isActive: false,
  },
];

export async function seedUsersData() {
  const userRepository = AppDataSource.getRepository(User);
  const saltRounds = 10;

  for (const userData of seedUsers) {
    const existingUser = await userRepository.findOne({
      where: { email: userData.email },
    });

    if (existingUser) {
      console.log(`⏭️  User ${userData.email} already exists, skipping...`);
      continue;
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(userData.password, saltRounds);
    
    const user = userRepository.create({
      ...userData,
      password: hashedPassword,
    });
    
    await userRepository.save(user);
    console.log(`✅ Created user: ${user.email}`);
  }

  console.log("✅ User seeding completed!");
}