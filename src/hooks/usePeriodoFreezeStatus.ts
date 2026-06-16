'use client';

import { useQuery } from '@tanstack/react-query';

import api from '@/lib/api';

export type PeriodoFreezeSnapshot = {
  enabled: boolean;
  dia_cierre_mensual: number;
  modulos_bloqueados: string[];
  frozen_months: { anio: number; mes: number }[];
  desbloqueados: { anio: number; mes: number }[];
  auto_previous_month: { anio: number; mes: number } | null;
  today: string;
};

type Envelope<T> = { status: 'success'; data: T };

export function usePeriodoFreezeStatus() {
  return useQuery({
    queryKey: ['periodo', 'freeze-status'],
    queryFn: async () => {
      const { data } = await api.get<Envelope<PeriodoFreezeSnapshot>>('/periodo/freeze-status');
      return data.data;
    },
    staleTime: 60_000,
  });
}
