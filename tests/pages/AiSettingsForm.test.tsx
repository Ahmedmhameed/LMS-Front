import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { expect, it, vi } from 'vitest';
import { AiSettingsForm } from '../../src/pages/admin/AiSettingsForm';
import { API_BASE } from '../mocks/handlers';
import { server } from '../mocks/server';

vi.mock('../../src/context/AuthContext', () => ({
  useAuth: () => ({ token: 'admin-token' }),
}));

const endpoint = `${API_BASE}/admin/ai-settings`;
const metadata = { configured: true, stored: true, updated_at: '2026-11-28T12:00:00Z', updated_by: 7 };
const settings = {
  primary_model: 'gpt-4o',
  fallback_model: 'gpt-4o',
  timeout_ms: 30000,
  max_retries: 3,
  token_limit: 4096,
  temperature: 0.7,
  grading_mode: 'review_required',
  credentials: {
    api_key: { ...metadata, masked: '••••abcd' },
    base_url: { ...metadata, masked: null, value: 'https://provider.example.test/v1' },
  },
};

function renderSettings() {
  server.use(http.get(endpoint, () => HttpResponse.json({
    data: settings,
    models: { 'gpt-4o': { label: 'GPT-4o', id: 'gpt-4o', provider: 'openai' } },
  })));
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><AiSettingsForm /></QueryClientProvider>);
  return client;
}

it('renders only masked status and leaves the password input empty', async () => {
  renderSettings();
  expect(await screen.findByText('Configured (••••abcd)')).toBeVisible();
  const key = screen.getByLabelText('API key');
  expect(key).toHaveAttribute('type', 'password');
  expect(key).toHaveAttribute('autocomplete', 'new-password');
  expect(key).toHaveValue('');
  expect(screen.getAllByText(/by admin #7/)).toHaveLength(2);
  expect(screen.getByRole('button', { name: 'Save Gateway Settings' })).toBeDisabled();
});

it('saves only the changed credential and clears it without putting it in a query or mutation cache', async () => {
  const received = vi.fn();
  server.use(http.put(endpoint, async ({ request }) => {
    received(await request.json());
    return HttpResponse.json({ message: 'Saved' });
  }));
  const client = renderSettings();
  const key = await screen.findByLabelText('API key');
  const newKey = 'fixture-new-provider-key-1234';
  fireEvent.change(key, { target: { value: newKey } });
  fireEvent.click(screen.getByRole('button', { name: 'Save Gateway Settings' }));
  await waitFor(() => expect(received).toHaveBeenCalledWith({ api_key: newKey }));
  await waitFor(() => expect(key).toHaveValue(''));
  expect(client.getMutationCache().getAll()).toHaveLength(0);
  expect(JSON.stringify(client.getQueriesData({}))).not.toContain(newKey);
  expect(JSON.stringify(localStorage)).not.toContain(newKey);
  expect(JSON.stringify(sessionStorage)).not.toContain(newKey);
});

it.each([
  ['Delete API key', 'api-key'],
  ['Delete base URL', 'base-url'],
])('confirms %s before sending the DELETE request', async (label, field) => {
  const received = vi.fn();
  server.use(http.delete(`${endpoint}/${field}`, ({ request }) => {
    received(request.headers.get('Authorization'));
    return new HttpResponse(null, { status: 204 });
  }));
  renderSettings();
  fireEvent.click(await screen.findByRole('button', { name: label }));
  const dialog = await screen.findByRole('dialog');
  expect(received).not.toHaveBeenCalled();
  fireEvent.click(within(dialog).getByRole('button', { name: 'Confirm' }));
  await waitFor(() => expect(received).toHaveBeenCalledWith('Bearer admin-token'));
});

it.each([
  [true, 200, 'Connection OK (200, 18 ms)'],
  [false, 401, 'Connection failed (401, 18 ms)'],
])('shows the test connection result for ok=%s', async (ok, status, label) => {
  server.use(http.post(`${endpoint}/test`, () => HttpResponse.json({ ok, status, latency_ms: 18 })));
  renderSettings();
  fireEvent.click(await screen.findByRole('button', { name: 'Test connection' }));
  expect(await screen.findByText(label)).toBeVisible();
});
