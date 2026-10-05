import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NewConversationDialog } from '../../src/components/messages/NewConversationDialog';
import { MessageThread } from '../../src/components/messages/MessageThread';
import { MessageComposer } from '../../src/components/messages/MessageComposer';
import { server } from '../mocks/server';
import { http, HttpResponse } from 'msw';
import type { Conversation, User } from '../../src/types';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

const mockUser: User = {
  id: 1,
  name: 'Current User',
  email: 'current@example.com',
  roles: ['student'],
};

vi.mock('../../src/context/AuthContext', () => ({
  useAuth: () => ({
    token: 'fake-token',
    user: mockUser,
    isLoading: false,
    isAuthenticated: true,
    login: vi.fn(),
    logout: vi.fn(),
    register: vi.fn(),
    refreshUser: vi.fn(),
    updateUser: vi.fn(),
  }),
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('Phase 11D Messaging Search & Blocking UI', () => {
  const mockOnClose = vi.fn();
  const mockOnSuccess = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('NewConversationDialog searches users and submits selected recipient_id', async () => {
    let capturedBody: Record<string, unknown> | null = null;

    server.use(
      http.get(`${API_BASE}/users/search`, ({ request }) => {
        const url = new URL(request.url);
        const query = url.searchParams.get('q');
        if (query === 'bob') {
          return HttpResponse.json({
            data: [
              { id: 2, name: 'Bob Jones', email: 'bob@example.com' },
            ],
          });
        }
        return HttpResponse.json({ data: [] });
      }),

      http.post(`${API_BASE}/conversations`, async ({ request }) => {
        capturedBody = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({
          data: { id: 101, type: 'direct', created_by: 1, participants: [] },
        }, { status: 201 });
      })
    );

    render(
      <NewConversationDialog onClose={mockOnClose} onSuccess={mockOnSuccess} />,
      { wrapper: createWrapper() }
    );

    const searchInput = screen.getByLabelText(/Search people by name or email/i);
    fireEvent.change(searchInput, { target: { value: 'bob' } });

    // Wait for debounced search results
    const userOption = await screen.findByText('Bob Jones');
    expect(userOption).toBeInTheDocument();
    expect(screen.getByText('bob@example.com')).toBeInTheDocument();

    // Select recipient
    fireEvent.click(screen.getByText('Select'));

    // Start chat
    fireEvent.click(screen.getByRole('button', { name: /Start Chat/i }));

    await waitFor(() => {
      expect(mockOnSuccess).toHaveBeenCalled();
    });

    expect(capturedBody).toEqual({
      recipient_id: 2,
      course_id: undefined,
    });
  });

  it('MessageThread renders block confirmation and invokes block API', async () => {
    let blockApiCalled = false;

    server.use(
      http.post(`${API_BASE}/users/2/block`, () => {
        blockApiCalled = true;
        return HttpResponse.json({ message: 'User blocked successfully.' });
      })
    );

    const sampleConversation: Conversation = {
      id: 50,
      course_id: null,
      type: 'direct',
      title: null,
      created_by: 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      participants: [
        { id: 1, conversation_id: 50, user_id: 1, last_read_at: null, joined_at: null, user: mockUser },
        { id: 2, conversation_id: 50, user_id: 2, last_read_at: null, joined_at: null, user: { id: 2, name: 'Alice Smith', email: 'alice@example.com', roles: ['student'] } },
      ],
    };

    render(
      <MessageThread
        selectedConversation={sampleConversation}
        messages={[]}
        messagesLoading={false}
        currentUser={mockUser}
      />,
      { wrapper: createWrapper() }
    );

    // Open action menu
    fireEvent.click(screen.getByLabelText(/Conversation actions menu/i));

    // Click block button
    const blockBtn = screen.getByRole('button', { name: /Block User/i });
    fireEvent.click(blockBtn);

    // Confirmation modal opens
    expect(screen.getByText(/Block Alice Smith\?/i)).toBeInTheDocument();

    // Confirm block action inside modal
    const confirmBlockBtn = screen.getAllByRole('button', { name: /Block User/i })[0];
    fireEvent.click(confirmBlockBtn);

    await waitFor(() => {
      expect(blockApiCalled).toBe(true);
    });
  });

  it('MessageComposer handles 403 Forbidden error and shows blocked state', async () => {
    server.use(
      http.post(`${API_BASE}/conversations/50/messages`, () => {
        return HttpResponse.json({ message: 'Messaging between these users is blocked.' }, { status: 403 });
      })
    );

    render(<MessageComposer conversationId={50} />, { wrapper: createWrapper() });

    const input = screen.getByLabelText(/Message text input/i);
    fireEvent.change(input, { target: { value: 'Hello' } });

    const sendBtn = screen.getByRole('button', { name: /Send/i });
    fireEvent.click(sendBtn);

    // Blocked composer notice appears
    const blockedNotice = await screen.findByText(/Messaging between these users is blocked/i);
    expect(blockedNotice).toBeInTheDocument();
  });
});
