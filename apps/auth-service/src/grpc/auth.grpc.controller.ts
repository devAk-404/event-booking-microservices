import { UserService } from '../services/user.service';

import { OrganizationService } from '../services/organization.service';

const userService = new UserService();

const organizationService = new OrganizationService();

export const authGrpcController = {
  GetUser: async (call: any, callback: any) => {
    try {
      const user = await userService.getUserById(call.request.userId);

      callback(null, user);
    } catch (error) {
      callback(error);
    }
  },

  GetOrganization: async (call: any, callback: any) => {
    try {
      const organization = await organizationService.getOrganizationById(
        call.request.organizationId
      );

      callback(null, organization);
    } catch (error) {
      callback(error);
    }
  },

  GetOrganizationsByIds: async (call: any, callback: any) => {
    try {
      const organizations = await organizationService.getOrganizationsByIds(
        call.request.organizationIds
      );

      callback(null, {
        organizations,
      });
    } catch (error) {
      callback(error);
    }
  },

  GetUsersByIds: async (call: any, callback: any) => {
    try {
      const users = await userService.getUsersByIds(call.request.userIds);

      return callback(null, {
        users: users.map((user) => ({
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        })),
      });
    } catch (error) {
      return callback(error as Error);
    }
  },
};
