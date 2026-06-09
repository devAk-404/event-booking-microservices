import { Request, Response } from 'express';

import { OrganizationService } from '../services/organization.service';

export class OrganizationController {
  private organizationService = new OrganizationService();

  createOrganization = async (req: Request, res: Response) => {
    const organization = await this.organizationService.createOrganization(
      req.body
    );

    res.status(201).json({
      success: true,
      data: organization,
    });
  };

  getOrganizations = async (req: Request, res: Response) => {
    const organizations = await this.organizationService.getOrganizations();

    res.status(200).json({
      success: true,
      data: organizations,
    });
  };

  getOrganizationById = async (req: Request, res: Response) => {
    const organization = await this.organizationService.getOrganizationById(
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      data: organization,
    });
  };

  updateOrganization = async (req: Request, res: Response) => {
    const organization = await this.organizationService.updateOrganization(
      req.params.id as string,
      req.body
    );

    res.status(200).json({
      success: true,
      data: organization,
    });
  };

  disableOrganization = async (req: Request, res: Response) => {
    const organization = await this.organizationService.disableOrganization(
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      message: 'Organization disabled successfully',
      data: organization,
    });
  };

  enableOrganization = async (req: Request, res: Response) => {
    const organization = await this.organizationService.enableOrganization(
      req.params.id as string
    );

    res.status(200).json({
      success: true,
      message: 'Organization enabled successfully',
      data: organization,
    });
  };

  getOrganizationStats = async (req: Request, res: Response) => {
    const stats = await this.organizationService.getOrganizationStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  };
}
