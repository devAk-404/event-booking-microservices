import { apiClient, unwrap } from '../api/client';

export interface Organization {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    users: number;
  };
}

export interface OrganizationDetails extends Organization {
  users: {
    id: string;
    name: string;
    email: string;
    role: string;
    isActive: boolean;
    createdAt: string;
  }[];
}

export async function fetchOrganizations() {
  return unwrap<Organization[]>(await apiClient.get('/organizations'));
}

export async function fetchOrganization(id: string) {
  return unwrap<OrganizationDetails>(
    await apiClient.get(`/organizations/${id}`)
  );
}

export async function createOrganization(payload: { name: string }) {
  return unwrap<Organization>(await apiClient.post('/organizations', payload));
}

export async function updateOrganization(
  id: string,
  payload: {
    name: string;
  }
) {
  return unwrap<Organization>(
    await apiClient.put(`/organizations/${id}`, payload)
  );
}

export async function disableOrganization(id: string) {
  return unwrap(await apiClient.patch(`/organizations/${id}/disable`));
}

export async function enableOrganization(id: string) {
  return unwrap(await apiClient.patch(`/organizations/${id}/enable`));
}
