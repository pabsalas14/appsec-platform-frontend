import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import TemaEmergentePage from '../temas_emergentes/registros/page';
import * as hooks from '@/hooks/useTemaEmergentes';

vi.mock('@/hooks/useTemaEmergentes');
vi.mock('@/hooks/useUrlFilters', () => ({
  useUrlFilters: () => ({
    getParam: vi.fn(() => null),
    getNumParam: vi.fn(() => undefined),
    setParam: vi.fn(),
    setParams: vi.fn(),
    clearAll: vi.fn(),
    searchParams: new URLSearchParams(),
  }),
}));
vi.mock('@/hooks/useCelulas', () => ({
  useCelulas: () => ({ data: [], isLoading: false }),
}));

const meta = { page: 1, page_size: 20, total: 0, total_pages: 1 };

const createWrapper = () => {
  const queryClient = new QueryClient();
  function QueryClientTestWrapper({ children }: { children: React.ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  }
  QueryClientTestWrapper.displayName = 'QueryClientTestWrapper';
  return QueryClientTestWrapper;
};

describe('TemaEmergentePage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders loading state', () => {
    vi.mocked(hooks.useTemaEmergentes).mockReturnValue({
      data: undefined,
      isLoading: true,
    } as ReturnType<typeof hooks.useTemaEmergentes>);

    render(<TemaEmergentePage />, { wrapper: createWrapper() });
    expect(screen.getByText(/Registros — Temas emergentes/i)).toBeInTheDocument();
  });

  it('renders empty state', async () => {
    vi.mocked(hooks.useTemaEmergentes).mockReturnValue({
      data: { items: [], meta },
      isLoading: false,
    } as ReturnType<typeof hooks.useTemaEmergentes>);

    render(<TemaEmergentePage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText(/Sin temas emergentes/i)).toBeInTheDocument();
    });
  });

  it('renders emerging topics list', async () => {
    const mockTopics = [
      {
        id: '1',
        titulo: 'CVE-2024-001',
        descripcion: 'Critical vulnerability',
        tipo: 'tecnologico',
        impacto: 'alto',
        estado: 'abierto',
        fuente: 'x',
        celula_id: null,
        created_at: '',
        updated_at: '',
        user_id: 'u',
      },
    ];

    vi.mocked(hooks.useTemaEmergentes).mockReturnValue({
      data: { items: mockTopics, meta: { ...meta, total: 1 } },
      isLoading: false,
    } as ReturnType<typeof hooks.useTemaEmergentes>);

    render(<TemaEmergentePage />, { wrapper: createWrapper() });

    expect(screen.getByText('CVE-2024-001')).toBeInTheDocument();
  });

  it('renders create button', () => {
    vi.mocked(hooks.useTemaEmergentes).mockReturnValue({
      data: { items: [], meta },
      isLoading: false,
    } as ReturnType<typeof hooks.useTemaEmergentes>);

    render(<TemaEmergentePage />, { wrapper: createWrapper() });

    expect(screen.getByText(/Nuevo tema/i)).toBeInTheDocument();
  });
});
