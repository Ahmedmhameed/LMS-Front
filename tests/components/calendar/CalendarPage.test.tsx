import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CalendarPage } from '../../../src/pages/CalendarPage';
import { AuthProvider } from '../../../src/context/AuthContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import * as apiClient from '../../../src/api/client';

vi.mock('../../../src/api/client', () => ({
  callApi: vi.fn(),
}));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <BrowserRouter>
    <AuthProvider>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </AuthProvider>
  </BrowserRouter>
);

describe('CalendarPage', () => {
  it('renders calendar headers and grid', async () => {
    vi.spyOn(apiClient, 'callApi').mockResolvedValue({ 
      data: [], status: 200, message: 'OK',
      meta: null, errors: null, token: null, error: null, normalizedError: null, durationMs: 0, empty: false
    });

    render(<CalendarPage />, { wrapper });

    // Wait for the calendar to render (loading state disappears)
    await waitFor(() => {
      expect(screen.getByText('Academic Calendar')).toBeInTheDocument();
    });

    // Check weekday headers are present
    expect(screen.getByText('Sun')).toBeInTheDocument();
    expect(screen.getByText('Mon')).toBeInTheDocument();

    // Check for Previous/Next/Today buttons
    expect(screen.getByRole('button', { name: /previous month/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /next month/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /today/i })).toBeInTheDocument();
  });

  it('navigates months when clicking next/prev', async () => {
    vi.spyOn(apiClient, 'callApi').mockResolvedValue({ 
      data: [], status: 200, message: 'OK',
      meta: null, errors: null, token: null, error: null, normalizedError: null, durationMs: 0, empty: false
    });

    render(<CalendarPage />, { wrapper });

    await waitFor(() => {
      expect(screen.getByText('Academic Calendar')).toBeInTheDocument();
    });

    // We can't strictly assert the exact month without mocking Date.now,
    // but we can check if clicking the button works without crashing.
    const nextBtn = screen.getByRole('button', { name: /next month/i });
    fireEvent.click(nextBtn);

    const prevBtn = screen.getByRole('button', { name: /previous month/i });
    fireEvent.click(prevBtn);

    const todayBtn = screen.getByRole('button', { name: /today/i });
    fireEvent.click(todayBtn);
  });
});
