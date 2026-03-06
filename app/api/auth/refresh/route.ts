import { User } from '@/entities/user.entity';
import { generateAccessToken, RefreshTokenService } from '@/lib/auth';
import { RefreshTokenRequest, RefreshTokenResponse } from '@/lib/auth/types';
import { getDataSource } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body: RefreshTokenRequest = await request.json();
    const { refreshToken } = body;

    // Validate input
    if (!refreshToken) {
      return NextResponse.json(
        { error: 'Refresh token is required' },
        { status: 400 }
      );
    }

    // Get client info for new refresh token
    const userAgent = request.headers.get('user-agent') || undefined;
    const forwarded = request.headers.get('x-forwarded-for');
    const realIp = request.headers.get('x-real-ip');
    const ipAddress = forwarded?.split(',')[0] || realIp || undefined;

    // Rotate refresh token (validate old, create new)
    const newRefreshTokenInfo = await RefreshTokenService.rotateRefreshToken(
      refreshToken,
      {
        deviceInfo: userAgent,
        ipAddress,
        expiresInDays: 7,
      }
    );

    if (!newRefreshTokenInfo) {
      return NextResponse.json(
        { error: 'Invalid or expired refresh token' },
        { status: 401 }
      );
    }

    // Get user info for access token
    const dataSource = await getDataSource();
    const userRepository = dataSource.getRepository(User);
    const user = await userRepository.findOne({ 
      where: { id: newRefreshTokenInfo.userId },
      select: ['id', 'email']
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 401 }
      );
    }

    // Generate new access token
    const newAccessToken = generateAccessToken(user.id, user.email);

    // Prepare response
    const response: RefreshTokenResponse = {
      accessToken: newAccessToken,
      refreshToken: newRefreshTokenInfo.token,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error('Token refresh error>>>>:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
