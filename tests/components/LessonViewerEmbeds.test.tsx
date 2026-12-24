import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { expect, it, vi } from 'vitest';
import { LessonViewer } from '../../src/components/LessonViewer';
import { API_BASE } from '../mocks/handlers';
import { server } from '../mocks/server';

vi.mock('../../src/context/AuthContext', () => ({ useAuth: () => ({ token: null, user: null }) }));

function renderLesson(fields: { video_url?: string; content?: string }) {
  server.use(
    http.get(`${API_BASE}/lessons/2`, () => HttpResponse.json({
      data: { id: 2, module_id: 1, title: 'Video lesson', type: 'video', ...fields },
    })),
    http.get(`${API_BASE}/lessons/2/navigation`, () => HttpResponse.json({ data: {} })),
  );

  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/courses/1/lessons/2']}>
        <Routes>
          <Route path="/courses/:courseId/lessons/:lessonId" element={<LessonViewer />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

it('renders a sandboxed canonical iframe for an allowed video', async () => {
  renderLesson({ video_url: 'https://player.vimeo.com/video/1234?autoplay=1' });

  const frame = await screen.findByTitle('Video lesson');
  expect(frame).toHaveAttribute('src', 'https://player.vimeo.com/video/1234');
  expect(frame).toHaveAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation allow-popups');
  expect(frame).toHaveAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
  expect(frame).toHaveAttribute('loading', 'lazy');
  expect(frame).toHaveAttribute('allow', 'accelerometer; encrypted-media; picture-in-picture');
});

it('shows a notice for a disallowed video URL', async () => {
  const { container } = renderLesson({ video_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ' });

  expect(await screen.findByText('This video embed is not supported.')).toBeInTheDocument();
  expect(container.querySelector('iframe')).toBeNull();
});

it('rebuilds the first legacy iframe and preserves surrounding lesson text', async () => {
  const { container } = renderLesson({
    content: '<p>Lesson notes</p><iframe src="https://player.vimeo.com/video/1234" srcdoc="Unsafe"></iframe><iframe src="https://example.test"></iframe>',
  });

  const frame = await screen.findByTitle('Video lesson');
  expect(frame).toHaveAttribute('src', 'https://player.vimeo.com/video/1234');
  expect(frame).not.toHaveAttribute('srcdoc');
  expect(container.querySelectorAll('iframe')).toHaveLength(1);
  expect(screen.getByText('Lesson notes')).toBeInTheDocument();
});
