import { RefreshToken } from '@/entities/refresh-token.entity';
import { User } from '@/entities/user.entity';
import { getDataSource } from '@/lib/db';
import { generateRefreshToken } from './jwt';

export interface CreateRefreshTokenOptions {
  userId: string;
  deviceInfo?: string;
  ipAddress?: string;
  expiresInDays?: number;
}

export interface RefreshTokenInfo {
  id: string;
  token: string;
  userId: string;
  expiresAt: Date;
  deviceInfo?: string;
  ipAddress?: string;
  isActive: boolean;
  createdAt: Date;
}

export class RefreshTokenService {
  private static async getRepository() {
    const dataSource = await getDataSource();
    return dataSource.getRepository(RefreshToken);
  }

  private static async getUserRepository() {
    const dataSource = await getDataSource();
    return dataSource.getRepository(User);
  }

  /**
   * Create and store a new refresh token in the database
   */
  static async createRefreshToken(options: CreateRefreshTokenOptions): Promise<RefreshTokenInfo> {
    const { userId, deviceInfo, ipAddress, expiresInDays = 7 } = options;

    // Generate JWT token
    const userRepository = await this.getUserRepository();
    const user = await userRepository.findOne({ where: { id: userId } });
    
    if (!user) {
      throw new Error('User not found');
    }

    const jwtToken = generateRefreshToken(userId, user.email);
    
    // Calculate expiration date
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);

    // Store in database
    const refreshTokenRepository = await this.getRepository();
    const refreshToken = refreshTokenRepository.create({
      token: jwtToken,
      userId,
      expiresAt,
      deviceInfo,
      ipAddress,
      isActive: true,
    });

    await refreshTokenRepository.save(refreshToken);

    return {
      id: refreshToken.id,
      token: refreshToken.token,
      userId: refreshToken.userId,
      expiresAt: refreshToken.expiresAt,
      deviceInfo: refreshToken.deviceInfo,
      ipAddress: refreshToken.ipAddress,
      isActive: refreshToken.isActive,
      createdAt: refreshToken.createdAt,
    };
  }

  /**
   * Validate a refresh token from the database
   */
  static async validateRefreshToken(token: string): Promise<RefreshTokenInfo | null> {
    const refreshTokenRepository = await this.getRepository();
    
    const refreshToken = await refreshTokenRepository.findOne({
      where: { token, isActive: true },
      relations: ['user'],
    });

    if (!refreshToken) {
      return null;
    }

    // Check if token is expired
    if (refreshToken.isExpired()) {
      // Mark as inactive
      refreshToken.isActive = false;
      await refreshTokenRepository.save(refreshToken);
      return null;
    }

    // Check if user is still active
    if (!refreshToken.user.isActive) {
      return null;
    }

    return {
      id: refreshToken.id,
      token: refreshToken.token,
      userId: refreshToken.userId,
      expiresAt: refreshToken.expiresAt,
      deviceInfo: refreshToken.deviceInfo,
      ipAddress: refreshToken.ipAddress,
      isActive: refreshToken.isActive,
      createdAt: refreshToken.createdAt,
    };
  }

  /**
   * Revoke a specific refresh token
   */
  static async revokeRefreshToken(token: string): Promise<boolean> {
    const refreshTokenRepository = await this.getRepository();
    
    const refreshToken = await refreshTokenRepository.findOne({
      where: { token, isActive: true },
    });

    if (!refreshToken) {
      return false;
    }

    refreshToken.isActive = false;
    await refreshTokenRepository.save(refreshToken);
    return true;
  }

  /**
   * Revoke all refresh tokens for a user
   */
  static async revokeAllUserTokens(userId: string): Promise<number> {
    const refreshTokenRepository = await this.getRepository();
    
    const result = await refreshTokenRepository.update(
      { userId, isActive: true },
      { isActive: false }
    );

    return result.affected || 0;
  }

  /**
   * Clean up expired tokens (for maintenance)
   */
  static async cleanupExpiredTokens(): Promise<number> {
    const refreshTokenRepository = await this.getRepository();
    
    const result = await refreshTokenRepository
      .createQueryBuilder()
      .delete()
      .where('expiresAt < :now', { now: new Date() })
      .execute();

    return result.affected || 0;
  }

  /**
   * Get all active refresh tokens for a user
   */
  static async getUserActiveTokens(userId: string): Promise<RefreshTokenInfo[]> {
    const refreshTokenRepository = await this.getRepository();
    
    const tokens = await refreshTokenRepository.find({
      where: { userId, isActive: true },
      order: { createdAt: 'DESC' },
    });

    return tokens.map(token => ({
      id: token.id,
      token: token.token,
      userId: token.userId,
      expiresAt: token.expiresAt,
      deviceInfo: token.deviceInfo,
      ipAddress: token.ipAddress,
      isActive: token.isActive,
      createdAt: token.createdAt,
    }));
  }

  /**
   * Rotate refresh token (revoke old, create new)
   */
  static async rotateRefreshToken(
    oldToken: string, 
    options: Omit<CreateRefreshTokenOptions, 'userId'>
  ): Promise<RefreshTokenInfo | null> {
    // Validate old token first
    const oldTokenInfo = await this.validateRefreshToken(oldToken);
    if (!oldTokenInfo) {
      return null;
    }

    // Revoke old token
    await this.revokeRefreshToken(oldToken);

    // Create new token
    return this.createRefreshToken({
      userId: oldTokenInfo.userId,
      ...options,
    });
  }
}
