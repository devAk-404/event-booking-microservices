import { Role } from '../generated/prisma';

import { prisma } from '../database/prisma';

export class UserRepository {
  async findByOrganizationId(organizationId: string) {
    return prisma.user.findMany({
      where: {
        organizationId,
        role: Role.ORG_ADMIN,
      },

      orderBy: {
        createdAt: 'desc',
      },

      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });
  }

  async findByIds(ids: string[]) {
    return prisma.user.findMany({
      where: {
        id: {
          in: ids,
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });
  }

  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: {
        email,
      },
      include: {
        organization: true,
      },
    });
  }

  async findById(id: string) {
    return prisma.user.findUnique({
      where: {
        id,
      },
      include: {
        organization: true,
      },
    });
  }

  async create(data: {
    name: string;
    email: string;
    passwordHash: string;
    role: Role;
    organizationId?: string;
  }) {
    return prisma.user.create({
      data,
    });
  }

  async findAll(filters?: { organizationId?: string; role?: Role }) {
    return prisma.user.findMany({
      where: {
        organizationId: filters?.organizationId,

        role: filters?.role,
      },

      include: {
        organization: {
          select: {
            id: true,
            name: true,
          },
        },
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async update(
    id: string,
    data: {
      name?: string;
      role?: Role;
      organizationId?: string;
    }
  ) {
    return prisma.user.update({
      where: {
        id,
      },
      data,
    });
  }

  async disable(id: string) {
    return prisma.user.update({
      where: {
        id,
      },
      data: {
        isActive: false,
      },
    });
  }

  async enable(id: string) {
    return prisma.user.update({
      where: {
        id,
      },
      data: {
        isActive: true,
      },
    });
  }

  async delete(id: string) {
    return prisma.user.delete({
      where: {
        id,
      },
    });
  }

  async getStats() {
    const [
      totalUsers,
      totalOrganizations,
      totalCustomers,
      totalOrgAdmins,
      totalSuperAdmins,
      activeUsers,
      inactiveUsers,
    ] = await Promise.all([
      prisma.user.count(),

      prisma.organization.count(),

      prisma.user.count({
        where: {
          role: Role.CUSTOMER,
        },
      }),

      prisma.user.count({
        where: {
          role: Role.ORG_ADMIN,
        },
      }),

      prisma.user.count({
        where: {
          role: Role.SUPER_ADMIN,
        },
      }),

      prisma.user.count({
        where: {
          isActive: true,
        },
      }),

      prisma.user.count({
        where: {
          isActive: false,
        },
      }),
    ]);

    return {
      totalUsers,
      totalOrganizations,
      totalCustomers,
      totalOrgAdmins,
      totalSuperAdmins,
      activeUsers,
      inactiveUsers,
    };
  }

  async getOrganizationUsers(organizationId: string) {
    return prisma.user.findMany({
      where: {
        organizationId,
      },

      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getOrganizationUserById(userId: string, organizationId: string) {
    return prisma.user.findFirst({
      where: {
        id: userId,
        organizationId,
      },

      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async updateUser(
    userId: string,
    data: {
      name?: string;
      email?: string;
      isActive?: boolean;
    }
  ) {
    return prisma.user.update({
      where: {
        id: userId,
      },

      data,
    });
  }

  async createOrganizationUser(data: {
    name: string;
    email: string;
    password: string;
    organizationId: string;
  }) {
    return prisma.user.create({
      data: {
        name: data.name,

        email: data.email,

        passwordHash: data.password,

        organizationId: data.organizationId,

        role: Role.CUSTOMER,

        isActive: true,
      },
    });
  }

  async getOrganizationStats(organizationId: string) {
    const [totalUsers, activeUsers, disabledUsers] = await Promise.all([
      prisma.user.count({
        where: {
          organizationId,
        },
      }),

      prisma.user.count({
        where: {
          organizationId,
          isActive: true,
        },
      }),

      prisma.user.count({
        where: {
          organizationId,
          isActive: false,
        },
      }),
    ]);

    return {
      totalUsers,
      activeUsers,
      disabledUsers,
    };
  }
}
