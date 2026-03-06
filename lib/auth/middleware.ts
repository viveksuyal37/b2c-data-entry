import { NextRequest, NextResponse } from 'next/server';
import { User } from '@/entities/user.entity';
import { getDataSource } from '@/lib/db';
import { verifyAccessToken } from './jwt';
import { AuthenticatedUser } from './types';

export interface AuthenticatedRequest extends NextRequest {
  user?: AuthenticatedUser;
}

export async function authenticateUser(request: NextRequest): Promise<{
  success: boolean;
  user?: AuthenticatedUser;
  error?: string;
}> {
  try {
    // Get token from Authorization header
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return {
        success: false,
        error: 'Authorization header missing or invalid format',
      };
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify token
    const decoded = verifyAccessToken(token);
    if (!decoded) {
      return {
        success: false,
        error: 'Invalid or expired access token',
      };
    }

    // Get database connection
    const dataSource = await getDataSource();
    const userRepository = dataSource.getRepository(User);

    // Find user to ensure they still exist and are active
    const user = await userRepository.findOne({ 
      where: { id: decoded.userId },
      select: ['id', 'name', 'email', 'isActive']
    });

    if (!user) {
      return {
        success: false,
        error: 'User not found',
      };
    }

    // Check if user is still active
    if (!user.isActive) {
      return {
        success: false,
        error: 'Account is deactivated',
      };
    }

    return {
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isActive: user.isActive,
      },
    };
  } catch (error) {
    console.error('Authentication error:', error);
    return {
      success: false,
      error: 'Authentication failed',
    };
  }
}

export function createAuthMiddleware() {
  return async (request: NextRequest) => {
    const authResult = await authenticateUser(request);
    
    if (!authResult.success) {
      return NextResponse.json(
        { error: authResult.error },
        { status: 401 }
      );
    }

    // Add user to request context (this is conceptual - in practice you'd use this in your route handlers)
    return null; // Return null to continue processing
  };
}

// Helper function to use in route handlers
export async function requireAuth(request: NextRequest): Promise<{
  user: AuthenticatedUser;
  response?: NextResponse;
}> {
  const authResult = await authenticateUser(request);
  
  if (!authResult.success) {
    return {
      user: {} as AuthenticatedUser,
      response: NextResponse.json(
        { error: authResult.error },
        { status: 401 }
      ),
    };
  }

  return {
    user: authResult.user!,
  };
}
