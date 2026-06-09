import { Role } from '../generated/prisma';

import { prisma } from '../database/prisma';

import { OrganizationRepository } from '../repositories/organization.repository';
import { UserRepository } from '../repositories/user.repository';

import { PasswordUtil } from '../utils/password';

import { AppError } from '../common/errors/app-error';

export class OrganizationService {
  private organizationRepository = new OrganizationRepository();

  private userRepository = new UserRepository();

  async createOrganization(data: { name: string }) {
    const existingOrganization = await this.organizationRepository.findByName(
      data.name
    );

    if (existingOrganization) {
      throw new AppError(409, 'Organization already exists');
    }

    const organization = await this.organizationRepository.create({
      name: data.name,
    });

    return organization;
  }

  async getOrganizations() {
    return this.organizationRepository.findAll();
  }

  async getOrganizationById(id: string) {
    const organization = await this.organizationRepository.findById(id);

    if (!organization) {
      throw new AppError(404, 'Organization not found');
    }

    return organization;
  }

  async updateOrganization(
    id: string,
    data: {
      name: string;
    }
  ) {
    const organization = await this.organizationRepository.findById(id);

    if (!organization) {
      throw new AppError(404, 'Organization not found');
    }

    const existingOrganization = await this.organizationRepository.findByName(
      data.name
    );

    if (existingOrganization && existingOrganization.id !== id) {
      throw new AppError(409, 'Organization name already exists');
    }

    return this.organizationRepository.update(id, {
      name: data.name,
    });
  }

  async disableOrganization(id: string) {
    const organization = await this.organizationRepository.findById(id);

    if (!organization) {
      throw new AppError(404, 'Organization not found');
    }

    return this.organizationRepository.disable(id);
  }

  async enableOrganization(id: string) {
    const organization = await this.organizationRepository.findById(id);

    if (!organization) {
      throw new AppError(404, 'Organization not found');
    }

    return this.organizationRepository.enable(id);
  }

  async getOrganizationStats() {
    return this.organizationRepository.getStats();
  }

  async getOrganizationsByIds(organizationIds: string[]) {
    return this.organizationRepository.findByIds(organizationIds);
  }
}
