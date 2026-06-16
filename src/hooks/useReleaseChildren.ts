'use client';

import { useQuery } from '@tanstack/react-query';

import api from '@/lib/api';
import type { EtapaRelease } from '@/lib/schemas/etapa_release.schema';
import type { PipelineRelease } from '@/lib/schemas/pipeline_release.schema';

type Envelope<T> = { status: 'success'; data: T };

export function useEtapaReleasesByServiceRelease(serviceReleaseId: string | undefined) {
  return useQuery({
    queryKey: ['etapa_releases', 'service_release', serviceReleaseId],
    queryFn: async () => {
      const { data } = await api.get<Envelope<EtapaRelease[]>>(
        `/etapa_releases/?service_release_id=${serviceReleaseId}`,
      );
      return data.data;
    },
    enabled: Boolean(serviceReleaseId),
  });
}

export function usePipelineReleasesByServiceRelease(serviceReleaseId: string | undefined) {
  return useQuery({
    queryKey: ['pipeline_releases', 'service_release', serviceReleaseId],
    queryFn: async () => {
      const { data } = await api.get<Envelope<PipelineRelease[]>>(
        `/pipeline_releases/?service_release_id=${serviceReleaseId}`,
      );
      return data.data;
    },
    enabled: Boolean(serviceReleaseId),
  });
}
