import { useQuery } from '@tanstack/react-query';

import api from '@/lib/api';

export type GlobalSearchHit = {
  tipo: string;
  id: string;
  nombre: string;
  descripcion: string;
  url: string;
};

export type GlobalSearchResponse = {
  results: Record<string, GlobalSearchHit[]>;
  query: string;
};

type Envelope = { status: 'success'; data: GlobalSearchResponse };

/**
 * Omnisearch backend (`GET /search?q=`) — resultados agrupados por categoría.
 */
export function useGlobalSearch(q: string, enabled: boolean) {
  const trimmed = q.trim();
  return useQuery({
    queryKey: ['global-search', trimmed],
    queryFn: async () => {
      const { data } = await api.get<Envelope>('/search', {
        params: { q: trimmed },
      });
      return data.data;
    },
    enabled: enabled && trimmed.length >= 2,
    staleTime: 15_000,
  });
}
