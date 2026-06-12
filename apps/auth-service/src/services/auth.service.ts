import { Role } from '../generated/prisma';

import { UserRepository } from '../repositories/user.repository';
import { RefreshTokenRepository } from '../repositories/refresh-token.repository';

import { PasswordUtil } from '../utils/password';
import { JwtUtil } from '../utils/jwt';
import { logger } from '../utils/logger';

import { AppError } from '../common/errors/app-error';

export class AuthService {
  private userRepository = new UserRepository();

  private refreshTokenRepository = new RefreshTokenRepository();

  private sanitizeUser(user: any) {
    const { passwordHash, ...safeUser } = user;

    return safeUser;
  }

  async register(data: { name: string; email: string; password: string }) {
    const existingUser = await this.userRepository.findByEmail(data.email);

    if (existingUser) {
      logger.warn({
        event: 'REGISTRATION_FAILED',
        email: data.email,
        reason: 'EMAIL_ALREADY_EXISTS',
      });

      throw new AppError(409, 'Email already registered');
    }

    const passwordHash = await PasswordUtil.hash(data.password);

    const user = await this.userRepository.create({
      name: data.name,
      email: data.email,
      passwordHash,
      role: Role.CUSTOMER,
    });

    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId ?? undefined,
    };

    const accessToken = JwtUtil.generateAccessToken(payload);

    const refreshToken = JwtUtil.generateRefreshToken(payload);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await this.refreshTokenRepository.create(user.id, refreshToken, expiresAt);

    logger.info({
      event: 'USER_REGISTERED',
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: this.sanitizeUser(user),
      accessToken,
      refreshToken,
    };
  }

  async login(email: string, password: string) {
    const user = await this.userRepository.findByEmail(email);

    /**
     * User not found
     */
    if (!user) {
      logger.warn({
        event: 'LOGIN_FAILED',
        email,
        reason: 'USER_NOT_FOUND',
      });

      throw new AppError(401, 'Invalid credentials');
    }

    /**
     * User inactive
     */
    if (!user.isActive) {
      logger.warn({
        event: 'LOGIN_FAILED',
        email,
        reason: 'USER_INACTIVE',
        userId: user.id,
      });

      throw new AppError(401, 'User is inactive');
    }

    /**
     * Organization inactive
     * Skip for SUPER_ADMIN
     */
    if (
      user.organizationId &&
      (!user.organization || !user.organization.isActive)
    ) {
      logger.warn({
        event: 'LOGIN_FAILED',
        email,
        reason: 'ORGANIZATION_INACTIVE',
        organizationId: user.organizationId,
      });

      throw new AppError(401, 'Organization is inactive');
    }

    /**
     * Password validation
     */
    const isPasswordValid = await PasswordUtil.compare(
      password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      logger.warn({
        event: 'LOGIN_FAILED',
        email,
        reason: 'INVALID_PASSWORD',
      });

      throw new AppError(401, 'Invalid credentials');
    }

    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId ?? undefined,
    };

    const accessToken = JwtUtil.generateAccessToken(payload);

    const refreshToken = JwtUtil.generateRefreshToken(payload);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await this.refreshTokenRepository.create(user.id, refreshToken, expiresAt);

    logger.info({
      event: 'USER_LOGGED_IN',
      userId: user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
    });

    return {
      user: this.sanitizeUser(user),
      accessToken,
      refreshToken,
    };
  }

  async logout(refreshToken: string) {
    await this.refreshTokenRepository.deleteByToken(refreshToken);

    logger.info({
      event: 'USER_LOGGED_OUT',
    });
  }

  async getMe(userId: string) {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    return this.sanitizeUser(user);
  }

  async refresh(refreshToken: string) {
    const tokenRecord =
      await this.refreshTokenRepository.findByToken(refreshToken);

    if (!tokenRecord) {
      logger.warn({
        event: 'TOKEN_REFRESH_FAILED',
        reason: 'INVALID_REFRESH_TOKEN',
      });

      throw new AppError(401, 'Invalid refresh token');
    }

    const payload = JwtUtil.verifyToken(refreshToken);

    const accessToken = JwtUtil.generateAccessToken(payload);

    logger.info({
      event: 'TOKEN_REFRESHED',
      userId: payload.userId,
    });

    return {
      accessToken,
    };
  }
}
