import { NextRequest, NextResponse } from 'next/server';
import { User } from '@/entities/user.entity';
import { getDataSource } from '@/lib/db';
import { comparePassword, generateAccessToken, RefreshTokenService } from '@/lib/auth';
import { LoginRequest, LoginResponse } from '@/lib/auth/types';

export async function POST(request: NextRequest) {
  try {
    const body: LoginRequest = await request.json();
    const { email, password } = body;

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Get database connection
    const dataSource = await getDataSource();
    const userRepository = dataSource.getRepository(User);

    // Find user by email
    const user = await userRepository.findOne({ 
      where: { email: email.toLowerCase() } 
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Check if user is active
    if (!user.isActive) {
      return NextResponse.json(
        { error: 'Account is deactivated' },
        { status: 401 }
      );
    }

    // Verify password
    if (!user.password) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Generate access token
    const accessToken = generateAccessToken(user.id, user.email);

    // Get client info for refresh token
    const userAgent = request.headers.get('user-agent') || undefined;
    const forwarded = request.headers.get('x-forwarded-for');
    const realIp = request.headers.get('x-real-ip');
    const ipAddress = forwarded?.split(',')[0] || realIp || undefined;

    // Create and store refresh token in database
    const refreshTokenInfo = await RefreshTokenService.createRefreshToken({
      userId: user.id,
      deviceInfo: userAgent,
      ipAddress,
      expiresInDays: 7,
    });

    // Prepare response
    const response: LoginResponse = {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isActive: user.isActive,
      },
      accessToken,
      refreshToken: refreshTokenInfo.token,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
