import { User } from "@/entities/user.entity";
import { requireAuth } from "@/lib/auth/middleware";
import { hashPassword } from "@/lib/auth/password";
import { getDataSource } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

// GET user by ID (Protected)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user: authenticatedUser, response } = await requireAuth(request);
    
    // If authentication failed, return the error response
    if (response) {
      return response;
    }

    const { id } = await params;
    const dataSource = await getDataSource();
    const userRepository = dataSource.getRepository(User);

    const user = await userRepository.findOne({
      where: { id },
      select: ["id", "name", "email", "isActive", "createdAt", "updatedAt"],
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user, { status: 200 });
  } catch (error) {
    console.error("Error fetching user:", error);
    return NextResponse.json(
      { error: "Failed to fetch user" },
      { status: 500 }
    );
  }
}

// PUT update user (Protected)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user: authenticatedUser, response } = await requireAuth(request);
    
    // If authentication failed, return the error response
    if (response) {
      return response;
    }

    const { id } = await params;
    const body = await request.json();
    const dataSource = await getDataSource();
    const userRepository = dataSource.getRepository(User);

    const user = await userRepository.findOne({ where: { id } });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // If password is being updated, hash it
    if (body.password) {
      body.password = await hashPassword(body.password);
    }

    // If email is being updated, normalize it
    if (body.email) {
      body.email = body.email.toLowerCase();
      
      // Check if email already exists (excluding current user)
      const existingUser = await userRepository.findOne({ 
        where: { email: body.email } 
      });
      if (existingUser && existingUser.id !== id) {
        return NextResponse.json(
          { error: "User with this email already exists" },
          { status: 409 }
        );
      }
    }

    // Update user fields
    Object.assign(user, body);
    await userRepository.save(user);

    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    return NextResponse.json(userWithoutPassword, { status: 200 });
  } catch (error) {
    console.error("Error updating user:", error);
    return NextResponse.json(
      { error: "Failed to update user" },
      { status: 500 }
    );
  }
}

// DELETE user (Protected)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user: authenticatedUser, response } = await requireAuth(request);
    
    // If authentication failed, return the error response
    if (response) {
      return response;
    }

    const { id } = await params;
    const dataSource = await getDataSource();
    const userRepository = dataSource.getRepository(User);

    const user = await userRepository.findOne({ where: { id } });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Prevent users from deleting themselves
    if (authenticatedUser.id === id) {
      return NextResponse.json(
        { error: "You cannot delete your own account" },
        { status: 403 }
      );
    }

    await userRepository.remove(user);

    return NextResponse.json(
      { message: "User deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting user:", error);
    return NextResponse.json(
      { error: "Failed to delete user" },
      { status: 500 }
    );
  }
}

