import { RefreshTokenService } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';

interface LogoutRequest {
  refreshToken: string;
  logoutAll?: boolean; // Optional: logout from all devices
}

export async function POST(request: NextRequest) {
  try {
    const body: LogoutRequest = await request.json();
    const { refreshToken, logoutAll = false } = body;

    // Validate input
    if (!refreshToken) {
      return NextResponse.json(
        { error: 'Refresh token is required' },
        { status: 400 }
      );
    }

    if (logoutAll) {
      // First validate the token to get user ID
      const tokenInfo = await RefreshTokenService.validateRefreshToken(refreshToken);
      if (!tokenInfo) {
        return NextResponse.json(
          { error: 'Invalid refresh token' },
          { status: 401 }
        );
      }

      // Revoke all tokens for the user
      const revokedCount = await RefreshTokenService.revokeAllUserTokens(tokenInfo.userId);
      
      return NextResponse.json(
        { 
          message: 'Successfully logged out from all devices',
          revokedTokens: revokedCount
        },
        { status: 200 }
      );
    } else {
      // Revoke only the specific token
      const revoked = await RefreshTokenService.revokeRefreshToken(refreshToken);
      
      if (!revoked) {
        return NextResponse.json(
          { error: 'Invalid refresh token' },
          { status: 401 }
        );
      }

      return NextResponse.json(
        { message: 'Successfully logged out' },
        { status: 200 }
      );
    }
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
