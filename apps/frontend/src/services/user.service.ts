import { apiClient, unwrap } from '../api/client';
import {
  CreateOrganizationUserPayload,
  OrganizationUser,
  UpdateOrganizationUserPayload,
} from '../types';

export interface OrganizationAdmin {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export interface CreateAdminPayload {
  name: string;
  email: string;
  password: string;
  role: 'ORG_ADMIN';
  organizationId: string;
}

export interface UpdateAdminPayload {
  name: string;
  email: string;
}

export async function fetchOrganizationAdmins(organizationId: string) {
  return unwrap<OrganizationAdmin[]>(
    await apiClient.get(`/users/organization/${organizationId}`)
  );
}

export async function fetchUser(id: string) {
  return unwrap<OrganizationAdmin>(await apiClient.get(`/users/${id}`));
}

export async function createAdmin(payload: CreateAdminPayload) {
  return unwrap<OrganizationAdmin>(await apiClient.post('/users', payload));
}

export async function updateAdmin(id: string, payload: UpdateAdminPayload) {
  return unwrap<OrganizationAdmin>(
    await apiClient.put(`/users/${id}`, payload)
  );
}

export async function disableAdmin(id: string) {
  return unwrap(await apiClient.patch(`/users/${id}/disable`));
}

export async function enableAdmin(id: string) {
  return unwrap(await apiClient.patch(`/users/${id}/enable`));
}

export async function deleteAdmin(id: string) {
  return unwrap(await apiClient.delete(`/users/${id}`));
}

export async function fetchOrganizationUsers() {
  return unwrap<OrganizationUser[]>(
    await apiClient.get('/users/organization/users')
  );
}

export async function fetchOrganizationUser(id: string) {
  return unwrap<OrganizationUser>(
    await apiClient.get(`/users/organization/users/${id}`)
  );
}

export async function createOrganizationUser(
  payload: CreateOrganizationUserPayload
) {
  return unwrap<OrganizationUser>(
    await apiClient.post('/users/organization/users', payload)
  );
}

export async function updateOrganizationUser(
  id: string,
  payload: UpdateOrganizationUserPayload
) {
  return unwrap<OrganizationUser>(
    await apiClient.put(`/users/organization/users/${id}`, payload)
  );
}

export async function disableOrganizationUser(id: string) {
  return unwrap(
    await apiClient.patch(`/users/organization/users/${id}/disable`)
  );
}

export async function enableOrganizationUser(id: string) {
  return unwrap(
    await apiClient.patch(`/users/organization/users/${id}/enable`)
  );
}
