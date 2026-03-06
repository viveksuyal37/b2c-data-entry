import { requireAuth } from '@/lib/auth/middleware';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { user, response } = await requireAuth(request);
    
    // If authentication failed, return the error response
    if (response) {
      return response;
    }

    // Return user information
    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    console.error('Get user profile error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
