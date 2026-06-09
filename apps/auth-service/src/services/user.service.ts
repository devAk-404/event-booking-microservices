import { Role } from '../generated/prisma';

import { UserRepository } from '../repositories/user.repository';

import { OrganizationRepository } from '../repositories/organization.repository';

import { PasswordUtil } from '../utils/password';

import { logger } from '../utils/logger';

import { AppError } from '../common/errors/app-error';

export class UserService {
  private userRepository = new UserRepository();

  private organizationRepository = new OrganizationRepository();

  private sanitizeUser(user: any) {
    const { passwordHash, ...safeUser } = user;

    return safeUser;
  }

  async getUsersByOrganization(organizationId: string) {
    return this.userRepository.findByOrganizationId(organizationId);
  }

  async createUser(data: {
    name: string;
    email: string;
    password: string;
    role: Role;
    organizationId?: string;
  }) {
    const existingUser = await this.userRepository.findByEmail(data.email);

    if (existingUser) {
      throw new AppError(409, 'Email already registered');
    }

    if (data.organizationId) {
      const organization = await this.organizationRepository.findById(
        data.organizationId
      );

      if (!organization) {
        throw new AppError(404, 'Organization not found');
      }
    }

    const passwordHash = await PasswordUtil.hash(data.password);

    const user = await this.userRepository.create({
      name: data.name,
      email: data.email,
      passwordHash,
      role: data.role,
      organizationId: data.organizationId,
    });

    logger.info({
      event: 'USER_CREATED',
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return this.sanitizeUser(user);
  }

  async getUsers(filters?: { organizationId?: string; role?: Role }) {
    const users = await this.userRepository.findAll(filters);

    return users.map((user) => this.sanitizeUser(user));
  }

  async getUsersByIds(userIds: string[]) {
    return this.userRepository.findByIds(userIds);
  }

  async getUserById(id: string) {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    return this.sanitizeUser(user);
  }

  async updateUser(
    id: string,
    data: {
      name?: string;
      role?: Role;
      organizationId?: string;
    }
  ) {
    const existingUser = await this.userRepository.findById(id);

    if (!existingUser) {
      throw new AppError(404, 'User not found');
    }

    if (data.organizationId) {
      const organization = await this.organizationRepository.findById(
        data.organizationId
      );

      if (!organization) {
        throw new AppError(404, 'Organization not found');
      }
    }

    const user = await this.userRepository.update(id, data);

    logger.info({
      event: 'USER_UPDATED',
      userId: user.id,
    });

    return this.sanitizeUser(user);
  }

  async disableUser(id: string) {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    const updatedUser = await this.userRepository.disable(id);

    logger.info({
      event: 'USER_DISABLED',
      userId: id,
      email: user.email,
    });

    return this.sanitizeUser(updatedUser);
  }

  async enableUser(id: string) {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    const updatedUser = await this.userRepository.enable(id);

    logger.info({
      event: 'USER_ENABLED',
      userId: id,
      email: user.email,
    });

    return this.sanitizeUser(updatedUser);
  }

  async deleteUser(id: string) {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    await this.userRepository.delete(id);

    logger.info({
      event: 'USER_DELETED',
      userId: id,
      email: user.email,
    });

    return {
      success: true,
    };
  }

  async getStats() {
    const stats = await this.userRepository.getStats();

    return stats;
  }

  async getOrganizationUsers(organizationId: string) {
    return this.userRepository.getOrganizationUsers(organizationId);
  }

  async getOrganizationUserById(userId: string, organizationId: string) {
    const user = await this.userRepository.getOrganizationUserById(
      userId,
      organizationId
    );

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    return user;
  }

  async updateOrganizationUser(
    userId: string,
    organizationId: string,
    payload: {
      name?: string;
      email?: string;
      isActive?: boolean;
    }
  ) {
    const existingUser = await this.userRepository.getOrganizationUserById(
      userId,
      organizationId
    );

    if (!existingUser) {
      throw new AppError(404, 'User not found');
    }

    return this.userRepository.updateUser(userId, {
      name: payload.name,
      email: payload.email,
      isActive: payload.isActive,
    });
  }

  async disableOrganizationUser(userId: string, organizationId: string) {
    const user = await this.userRepository.getOrganizationUserById(
      userId,
      organizationId
    );

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    return this.userRepository.updateUser(userId, {
      isActive: false,
    });
  }

  async enableOrganizationUser(userId: string, organizationId: string) {
    const user = await this.userRepository.getOrganizationUserById(
      userId,
      organizationId
    );

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    return this.userRepository.updateUser(userId, {
      isActive: true,
    });
  }

  async createOrganizationUser(data: {
    name: string;
    email: string;
    password: string;
    organizationId?: string | null;
  }) {
    if (!data.organizationId) {
      throw new AppError(400, 'Organization not found');
    }

    const existingUser = await this.userRepository.findByEmail(data.email);

    if (existingUser) {
      throw new AppError(409, 'Email already exists');
    }

    const hashedPassword = await PasswordUtil.hash(data.password);

    return this.userRepository.createOrganizationUser({
      name: data.name,
      email: data.email,
      password: hashedPassword,
      organizationId: data.organizationId,
    });
  }

  async getOrganizationStats(organizationId: string) {
    return this.userRepository.getOrganizationStats(organizationId);
  }
}
