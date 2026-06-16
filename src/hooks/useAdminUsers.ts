import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import api from '@/lib/api';
import type { PaginatedResponse, User, UserAdminCreate, UserAdminUpdate } from '@/types';

/** Opciones de rol alineadas con ``VALID_ROLES`` del backend (GET /admin/users/valid-roles). */
export type ValidRoleOption = { value: string; label: string };

async function fetchValidRoles(): Promise<ValidRoleOption[]> {
  const res = await api.get<{ data: ValidRoleOption[] }>('/admin/users/valid-roles');
  return res.data.data;
}

export function useAdminValidRoles() {
  return useQuery({
    queryKey: ['admin', 'users', 'valid-roles'],
    queryFn: fetchValidRoles,
    staleTime: 60_000,
  });
}

export type UserListParams = {
  role?: string;
  is_active?: boolean;
  q?: string;
  page?: number;
  page_size?: number;
};

export type UserListResult = {
  items: User[];
  pagination: PaginatedResponse<User>['pagination'];
};

async function listUsers(params: UserListParams = {}): Promise<UserListResult> {
  const res = await api.get<PaginatedResponse<User>>('/admin/users', { params });
  // Compat: algunos despliegues antiguos exponen paginación solo en `meta`.
  const fallback =
    (res.data.meta as PaginatedResponse<User>['pagination'] | undefined) ??
    ({ page: 1, page_size: 25, total: res.data.data.length, total_pages: 1 } as PaginatedResponse<User>['pagination']);
  return { items: res.data.data, pagination: res.data.pagination ?? fallback };
}

async function createUser(data: UserAdminCreate): Promise<User> {
  const res = await api.post<{ data: User }>('/admin/users', data);
  return res.data.data;
}

async function updateUser({ id, data }: { id: string; data: UserAdminUpdate }): Promise<User> {
  const res = await api.patch<{ data: User }>(`/admin/users/${id}`, data);
  return res.data.data;
}

async function resetPassword({ id, password }: { id: string; password: string }): Promise<void> {
  await api.post(`/admin/users/${id}/reset-password`, { new_password: password });
}

async function deleteUser(id: string): Promise<void> {
  await api.delete(`/admin/users/${id}`);
}

async function reassignOwnership({
  fromUserId,
  toUserId,
  entities,
}: {
  fromUserId: string;
  toUserId: string;
  entities?: string[];
}): Promise<{ updated: Record<string, number> }> {
  const res = await api.post<{ data: { updated: Record<string, number> } }>('/admin/users/reassign-ownership', {
    from_user_id: fromUserId,
    to_user_id: toUserId,
    entities,
  });
  return res.data.data;
}

export function useAdminUsers(params: UserListParams = {}) {
  return useQuery({
    queryKey: ['admin', 'users', params],
    queryFn: () => listUsers(params),
    staleTime: 30_000,
  });
}

export function useCreateAdminUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createUser,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['admin', 'users'] });
      await qc.refetchQueries({ queryKey: ['admin', 'users'], type: 'active' });
      await qc.invalidateQueries({ queryKey: ['auth', 'me'] });
      await qc.refetchQueries({ queryKey: ['auth', 'me'], type: 'active' });
    },
  });
}

export function useUpdateAdminUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateUser,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['admin', 'users'] });
      await qc.refetchQueries({ queryKey: ['admin', 'users'], type: 'active' });
      await qc.invalidateQueries({ queryKey: ['auth', 'me'] });
      await qc.refetchQueries({ queryKey: ['auth', 'me'], type: 'active' });
    },
  });
}

export function useResetUserPassword() {
  return useMutation({ mutationFn: resetPassword });
}

export function useDeleteAdminUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteUser,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['admin', 'users'] });
      await qc.refetchQueries({ queryKey: ['admin', 'users'], type: 'active' });
    },
  });
}

export function useReassignOwnership() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: reassignOwnership,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['admin', 'users'] });
      await qc.refetchQueries({ queryKey: ['admin', 'users'], type: 'active' });
    },
  });
}
