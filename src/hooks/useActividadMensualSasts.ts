import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import api from '@/lib/api';
import type {
  ActividadMensualSast,
  ActividadMensualSastCreate,
  ActividadMensualSastUpdate,
} from '@/lib/schemas/actividad_mensual_sast.schema';

type Envelope<T> = { status: 'success'; data: T };

const KEY = ['actividad_mensual_sasts'] as const;
const KEY_CFG = ['actividad_mensual_sasts', 'config'] as const;

export function useActividadMensualSasts() {
  return useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const { data } = await api.get<Envelope<ActividadMensualSast[]>>('/actividad_mensual_sasts/');
      return data.data;
    },
  });
}

type ScoringConfig = {
  sub_estados_mes: string[];
  pesos_severidad: Record<string, number>;
};

export function useActividadMensualSastScoringConfig() {
  return useQuery({
    queryKey: KEY_CFG,
    queryFn: async () => {
      const { data } = await api.get<Envelope<ScoringConfig>>('/actividad_mensual_sasts/config/scoring');
      return data.data;
    },
  });
}

export function useCreateActividadMensualSast() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: ActividadMensualSastCreate) => {
      const { data } = await api.post<Envelope<ActividadMensualSast>>('/actividad_mensual_sasts/', payload);
      return data.data;
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: KEY });
      await qc.refetchQueries({ queryKey: KEY, type: 'active' });
    },
  });
}

export function useUpdateActividadMensualSast() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }: ActividadMensualSastUpdate & { id: string }) => {
      const { data } = await api.patch<Envelope<ActividadMensualSast>>(`/actividad_mensual_sasts/${id}`, payload);
      return data.data;
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: KEY });
      await qc.refetchQueries({ queryKey: KEY, type: 'active' });
    },
  });
}

export function useDeleteActividadMensualSast() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/actividad_mensual_sasts/${id}`);
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: KEY });
      await qc.refetchQueries({ queryKey: KEY, type: 'active' });
    },
  });
}

export function useSincronizarHallazgosActividadMensualSast() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post<Envelope<ActividadMensualSast>>(
        `/actividad_mensual_sasts/${id}/sincronizar-hallazgos`,
      );
      return data.data;
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: KEY });
      await qc.refetchQueries({ queryKey: KEY, type: 'active' });
    },
  });
}
