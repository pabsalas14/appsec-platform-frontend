'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import api from '@/lib/api';

type Envelope<T> = { status: 'success'; data: T };

export type DesbloquearPeriodoPayload = {
  anio: number;
  mes: number;
  motivo: string;
};

export function useDesbloquearPeriodoFreeze() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: DesbloquearPeriodoPayload) => {
      const { data } = await api.post<Envelope<Record<string, unknown>>>(
        '/admin/operacion/freeze/desbloquear-periodo',
        payload,
      );
      return data.data;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin', 'settings'] });
      void qc.invalidateQueries({ queryKey: ['periodo', 'freeze-status'] });
    },
  });
}
