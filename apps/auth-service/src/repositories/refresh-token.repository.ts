import { prisma } from '../database/prisma';

export class RefreshTokenRepository {
  async create(userId: string, token: string, expiresAt: Date) {
    return prisma.refreshToken.create({
      data: {
        userId,
        token,
        expiresAt,
      },
    });
  }

  async findByToken(token: string) {
    return prisma.refreshToken.findUnique({
      where: {
        token,
      },
    });
  }

  async deleteByToken(token: string) {
    return prisma.refreshToken.delete({
      where: {
        token,
      },
    });
  }
}
