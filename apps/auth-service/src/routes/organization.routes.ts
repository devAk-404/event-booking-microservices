import { Router } from 'express';

import { Role } from '../generated/prisma';

import { authenticate } from '../middlewares/authenticate.middleware';

import { authorize } from '../middlewares/authorize.middleware';

import { OrganizationController } from '../controllers/organization.controller';

const router = Router();

const organizationController = new OrganizationController();

router.use(authenticate, authorize([Role.SUPER_ADMIN]));

router.post('/', organizationController.createOrganization);

router.get('/', organizationController.getOrganizations);

router.get('/stats', organizationController.getOrganizationStats);

router.get('/:id', organizationController.getOrganizationById);

router.put('/:id', organizationController.updateOrganization);

router.patch('/:id/disable', organizationController.disableOrganization);

router.patch('/:id/enable', organizationController.enableOrganization);

export default router;
