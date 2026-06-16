import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import api from '@/lib/api';
import type { TemaEmergente, TemaEmergenteCreate, TemaEmergenteUpdate } from '@/lib/schemas/tema_emergente.schema';

type Envelope<T> = { status: 'success'; data: T };

export type TemaEmergenteListMeta = {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
};

export type TemaEmergenteListParams = {
  page?: number;
  page_size?: number;
  q?: string;
  estado?: string;
  tipo?: string;
  impacto?: string;
};

export type TemaEmergenteListResult = {
  items: TemaEmergente[];
  meta: TemaEmergenteListMeta;
};

type PaginatedEnvelope = {
  status: 'success';
  data: TemaEmergente[];
  meta: TemaEmergenteListMeta;
};

const KEY = ['temas_emergentes'] as const;

/** Listado paginado server-side (filtros vía query string API). */
export function useTemaEmergentes(params: TemaEmergenteListParams = {}) {
  const page = params.page ?? 1;
  const page_size = params.page_size ?? 200;
  const stable = { ...params, page, page_size };

  return useQuery({
    queryKey: [...KEY, stable] as const,
    queryFn: async (): Promise<TemaEmergenteListResult> => {
      const { data } = await api.get<PaginatedEnvelope>('/temas_emergentes/', {
        params: {
          page,
          page_size,
          ...(stable.q?.trim() ? { q: stable.q.trim() } : {}),
          ...(stable.estado?.trim() ? { estado: stable.estado.trim() } : {}),
          ...(stable.tipo?.trim() ? { tipo: stable.tipo.trim() } : {}),
          ...(stable.impacto?.trim() ? { impacto: stable.impacto.trim() } : {}),
        },
      });
      return { items: data.data, meta: data.meta };
    },
  });
}

export function useCreateTemaEmergente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: TemaEmergenteCreate) => {
      const { data } = await api.post<Envelope<TemaEmergente>>('/temas_emergentes/', payload);
      return data.data;
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: KEY });
      await qc.refetchQueries({ queryKey: KEY, type: 'active' });
    },
  });
}

export function useUpdateTemaEmergente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }: TemaEmergenteUpdate & { id: string }) => {
      const { data } = await api.patch<Envelope<TemaEmergente>>(`/temas_emergentes/${id}`, payload);
      return data.data;
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: KEY });
      await qc.refetchQueries({ queryKey: KEY, type: 'active' });
    },
  });
}

export function useDeleteTemaEmergente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/temas_emergentes/${id}`);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: KEY });
      await qc.refetchQueries({ queryKey: KEY, type: 'active' });
    },
  });
}
