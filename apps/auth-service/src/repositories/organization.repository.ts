import { prisma } from '../database/prisma';

export class OrganizationRepository {
  async create(data: { name: string }) {
    return prisma.organization.create({
      data,
    });
  }

  async findAll() {
    return prisma.organization.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        _count: {
          select: {
            users: true,
          },
        },
      },
    });
  }

  async findById(id: string) {
    return prisma.organization.findUnique({
      where: {
        id,
      },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            createdAt: true,
          },
        },
        _count: {
          select: {
            users: true,
          },
        },
      },
    });
  }

  async findByIds(ids: string[]) {
    return prisma.organization.findMany({
      where: {
        id: {
          in: ids,
        },
      },
    });
  }

  async findByName(name: string) {
    return prisma.organization.findUnique({
      where: {
        name,
      },
    });
  }

  async update(
    id: string,
    data: {
      name?: string;
    }
  ) {
    return prisma.organization.update({
      where: {
        id,
      },
      data,
    });
  }

  async disable(id: string) {
    return prisma.$transaction(async (tx) => {
      const organization = await tx.organization.update({
        where: {
          id,
        },
        data: {
          isActive: false,
        },
      });

      await tx.user.updateMany({
        where: {
          organizationId: id,
        },
        data: {
          isActive: false,
        },
      });

      return organization;
    });
  }

  async enable(id: string) {
    return prisma.$transaction(async (tx) => {
      const organization = await tx.organization.update({
        where: {
          id,
        },
        data: {
          isActive: true,
        },
      });

      await tx.user.updateMany({
        where: {
          organizationId: id,
        },
        data: {
          isActive: true,
        },
      });

      return organization;
    });
  }

  async exists(id: string) {
    const organization = await prisma.organization.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
      },
    });

    return !!organization;
  }

  async getStats() {
    const totalOrganizations = await prisma.organization.count();

    const activeOrganizations = await prisma.organization.count({
      where: {
        isActive: true,
      },
    });

    const inactiveOrganizations = await prisma.organization.count({
      where: {
        isActive: false,
      },
    });

    return {
      totalOrganizations,
      activeOrganizations,
      inactiveOrganizations,
    };
  }
}
