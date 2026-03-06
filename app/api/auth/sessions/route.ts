import { RefreshTokenService } from '@/lib/auth';
import { requireAuth } from '@/lib/auth/middleware';
import { NextRequest, NextResponse } from 'next/server';

// GET active sessions for the authenticated user
export async function GET(request: NextRequest) {
  try {
    const { user, response } = await requireAuth(request);
    
    // If authentication failed, return the error response
    if (response) {
      return response;
    }

    // Get all active refresh tokens for the user
    const activeSessions = await RefreshTokenService.getUserActiveTokens(user.id);

    // Format response (don't include actual tokens for security)
    const sessions = activeSessions.map(session => ({
      id: session.id,
      deviceInfo: session.deviceInfo,
      ipAddress: session.ipAddress,
      createdAt: session.createdAt,
      expiresAt: session.expiresAt,
      isActive: session.isActive,
    }));

    return NextResponse.json({ sessions }, { status: 200 });
  } catch (error) {
    console.error('Get sessions error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE specific session by ID
export async function DELETE(request: NextRequest) {
  try {
    const { user, response } = await requireAuth(request);
    
    // If authentication failed, return the error response
    if (response) {
      return response;
    }

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      );
    }

    // Get user's active sessions to verify ownership
    const activeSessions = await RefreshTokenService.getUserActiveTokens(user.id);
    const sessionToRevoke = activeSessions.find(session => session.id === sessionId);

    if (!sessionToRevoke) {
      return NextResponse.json(
        { error: 'Session not found or not owned by user' },
        { status: 404 }
      );
    }

    // Revoke the specific token
    const revoked = await RefreshTokenService.revokeRefreshToken(sessionToRevoke.token);

    if (!revoked) {
      return NextResponse.json(
        { error: 'Failed to revoke session' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: 'Session revoked successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Revoke session error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
