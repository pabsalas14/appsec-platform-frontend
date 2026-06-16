import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import api from '@/lib/api';
import type { Auditoria, AuditoriaCreate, AuditoriaUpdate } from '@/lib/schemas/auditoria.schema';

type Envelope<T> = { status: 'success'; data: T };

const KEY = ['auditorias'] as const;

export function useAuditorias() {
  return useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const { data } = await api.get<Envelope<Auditoria[]>>('/auditorias/');
      return data.data;
    },
  });
}

export function useAuditoria(id: string | undefined) {
  return useQuery({
    queryKey: [...KEY, id] as const,
    queryFn: async () => {
      const { data } = await api.get<Envelope<Auditoria>>(`/auditorias/${id}`);
      return data.data;
    },
    enabled: Boolean(id),
  });
}

export function useCreateAuditoria() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: AuditoriaCreate) => {
      const { data } = await api.post<Envelope<Auditoria>>('/auditorias/', payload);
      return data.data;
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: KEY });
      await qc.refetchQueries({ queryKey: KEY, type: 'active' });
    },
  });
}

export function useUpdateAuditoria() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }: AuditoriaUpdate & { id: string }) => {
      const { data } = await api.patch<Envelope<Auditoria>>(`/auditorias/${id}`, payload);
      return data.data;
    },
    onSuccess: (_d, variables) => {
      void qc.invalidateQueries({ queryKey: KEY });
      void qc.invalidateQueries({ queryKey: [...KEY, variables.id] });
    },
  });
}

export function useDeleteAuditoria() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/auditorias/${id}`);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: KEY });
      await qc.refetchQueries({ queryKey: KEY, type: 'active' });
    },
  });
}
