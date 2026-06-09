import { Request, Response } from 'express';

import { UserService } from '../services/user.service';

export class UserController {
  private userService = new UserService();

  getUsersByOrganization = async (req: Request, res: Response) => {
    const users = await this.userService.getUsersByOrganization(
      req.params.organizationId as string
    );

    res.status(200).json({
      success: true,
      data: users,
    });
  };

  createUser = async (req: Request, res: Response) => {
    const user = await this.userService.createUser(req.body);

    res.status(201).json({
      success: true,
      data: user,
    });
  };

  getUsers = async (req: Request, res: Response) => {
    const users = await this.userService.getUsers({
      organizationId: req.query.organizationId as string,

      role: req.query.role as any,
    });

    res.status(200).json({
      success: true,
      data: users,
    });
  };

  getUserById = async (req: Request, res: Response) => {
    const user = await this.userService.getUserById(req.params.id as string);

    res.status(200).json({
      success: true,
      data: user,
    });
  };

  updateUser = async (req: Request, res: Response) => {
    const user = await this.userService.updateUser(
      req.params.id as string,
      req.body
    );

    res.status(200).json({
      success: true,
      data: user,
    });
  };

  disableUser = async (req: Request, res: Response) => {
    const user = await this.userService.disableUser(req.params.id as string);

    res.status(200).json({
      success: true,
      message: 'User disabled successfully',
      data: user,
    });
  };

  enableUser = async (req: Request, res: Response) => {
    const user = await this.userService.enableUser(req.params.id as string);

    res.status(200).json({
      success: true,
      message: 'User enabled successfully',
      data: user,
    });
  };

  deleteUser = async (req: Request, res: Response) => {
    await this.userService.deleteUser(req.params.id as string);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  };

  getStats = async (req: Request, res: Response) => {
    const stats = await this.userService.getStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  };

  getMyOrganizationUsers = async (req: Request, res: Response) => {
    const users = await this.userService.getOrganizationUsers(
      req.user!.organizationId!
    );

    res.status(200).json({
      success: true,
      data: users,
    });
  };

  getOrganizationUserById = async (req: Request, res: Response) => {
    const user = await this.userService.getOrganizationUserById(
      req.params.id as string,
      req.user!.organizationId!
    );

    res.status(200).json({
      success: true,
      data: user,
    });
  };

  updateOrganizationUser = async (req: Request, res: Response) => {
    const user = await this.userService.updateOrganizationUser(
      req.params.id as string,
      req.user!.organizationId!,
      req.body
    );

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: user,
    });
  };

  disableOrganizationUser = async (req: Request, res: Response) => {
    const user = await this.userService.disableOrganizationUser(
      req.params.id as string,
      req.user!.organizationId!
    );

    res.status(200).json({
      success: true,
      message: 'User disabled successfully',
      data: user,
    });
  };

  enableOrganizationUser = async (req: Request, res: Response) => {
    const user = await this.userService.enableOrganizationUser(
      req.params.id as string,
      req.user!.organizationId!
    );

    res.status(200).json({
      success: true,
      message: 'User enabled successfully',
      data: user,
    });
  };

  createOrganizationUser = async (req: Request, res: Response) => {
    const organizationId = req.user?.organizationId;

    const user = await this.userService.createOrganizationUser({
      ...req.body,
      organizationId,
    });

    res.status(201).json({
      success: true,
      data: user,
    });
  };

  getOrganizationStats = async (req: Request, res: Response) => {
    const stats = await this.userService.getOrganizationStats(
      req.user!.organizationId!
    );

    res.status(200).json({
      success: true,
      data: stats,
    });
  };
}
