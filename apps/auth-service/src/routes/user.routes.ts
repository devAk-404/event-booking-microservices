import { Router } from 'express';

import { Role } from '../generated/prisma';

import { UserController } from '../controllers/user.controller';

import { authenticate } from '../middlewares/authenticate.middleware';

import { authorize } from '../middlewares/authorize.middleware';

const router = Router();

const userController = new UserController();

/**
 * Super Admin
 */

router.post(
  '/',
  authenticate,
  authorize([Role.SUPER_ADMIN]),
  userController.createUser
);

router.get(
  '/stats',
  authenticate,
  authorize([Role.SUPER_ADMIN]),
  userController.getStats
);

router.get(
  '/',
  authenticate,
  authorize([Role.SUPER_ADMIN]),
  userController.getUsers
);

/**
 * Organization Admin
 */

router.post(
  '/organization/users',
  authenticate,
  authorize([Role.ORG_ADMIN]),
  userController.createOrganizationUser
);

router.get(
  '/organization/users',
  authenticate,
  authorize([Role.ORG_ADMIN]),
  userController.getMyOrganizationUsers
);

router.get(
  '/organization/stats',
  authenticate,
  authorize([Role.ORG_ADMIN]),
  userController.getOrganizationStats
);

router.get(
  '/organization/users/:id',
  authenticate,
  authorize([Role.ORG_ADMIN]),
  userController.getOrganizationUserById
);

router.put(
  '/organization/users/:id',
  authenticate,
  authorize([Role.ORG_ADMIN]),
  userController.updateOrganizationUser
);

router.patch(
  '/organization/users/:id/disable',
  authenticate,
  authorize([Role.ORG_ADMIN]),
  userController.disableOrganizationUser
);

router.patch(
  '/organization/users/:id/enable',
  authenticate,
  authorize([Role.ORG_ADMIN]),
  userController.enableOrganizationUser
);

router.get(
  '/organization/:organizationId',
  authenticate,
  authorize([Role.SUPER_ADMIN]),
  userController.getUsersByOrganization
);

/**
 * Super Admin user management
 */

router.get(
  '/:id',
  authenticate,
  authorize([Role.SUPER_ADMIN]),
  userController.getUserById
);

router.put(
  '/:id',
  authenticate,
  authorize([Role.SUPER_ADMIN]),
  userController.updateUser
);

router.patch(
  '/:id/disable',
  authenticate,
  authorize([Role.SUPER_ADMIN]),
  userController.disableUser
);

router.patch(
  '/:id/enable',
  authenticate,
  authorize([Role.SUPER_ADMIN]),
  userController.enableUser
);

router.delete(
  '/:id',
  authenticate,
  authorize([Role.SUPER_ADMIN]),
  userController.deleteUser
);

export default router;
