import { User } from "@/entities/user.entity";
import { requireAuth } from "@/lib/auth/middleware";
import { hashPassword } from "@/lib/auth/password";
import { getDataSource } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

// GET all users (Protected)
export async function GET(request: NextRequest) {
  try {
    const { user, response } = await requireAuth(request);
    
    // If authentication failed, return the error response
    if (response) {
      return response;
    }

    const dataSource = await getDataSource();
    const userRepository = dataSource.getRepository(User);
    
    const users = await userRepository.find({
      select: ["id", "name", "email", "isActive", "createdAt", "updatedAt"],
    });

    return NextResponse.json(users, { status: 200 });
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}

// POST create a new user (Protected)
export async function POST(request: NextRequest) {
  try {
    const { user: authenticatedUser, response } = await requireAuth(request);
    
    // If authentication failed, return the error response
    if (response) {
      return response;
    }

    const body = await request.json();
    const { name, email, password } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    const dataSource = await getDataSource();
    const userRepository = dataSource.getRepository(User);

    // Check if user already exists
    const existingUser = await userRepository.findOne({ where: { email: email.toLowerCase() } });
    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create new user
    const user = userRepository.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    await userRepository.save(user);

    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    return NextResponse.json(userWithoutPassword, { status: 201 });
  } catch (error) {
    console.error("Error creating user:", error);
    return NextResponse.json(
      { error: "Failed to create user" },
      { status: 500 }
    );
  }
}

