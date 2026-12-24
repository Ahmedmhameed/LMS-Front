import { describe, expect, it } from 'vitest';
import { parseEmbedUrl } from '../../src/lib/embeds';

describe('parseEmbedUrl', () => {
  it.each([
    ['https://www.youtube-nocookie.com/watch?v=dQw4w9WgXcQ&autoplay=1#t=7', 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'],
    ['https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1', 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'],
    ['https://player.vimeo.com/video/1234?autoplay=1#t=7', 'https://player.vimeo.com/video/1234'],
  ])('rebuilds %s as a canonical embed', (input, src) => {
    expect(parseEmbedUrl(input)).toEqual({ src });
  });

  it.each([
    'http://player.vimeo.com/video/1234',
    'javascript:void(0)',
    'https://youtube.com.evil.test/embed/dQw4w9WgXcQ',
    'https://www.youtube-nocookie.com.evil.test/embed/dQw4w9WgXcQ',
    'https://www.youtube.com/embed/dQw4w9WgXcQ',
    'https://user:pass@player.vimeo.com/video/1234',
    'https://player.vimeo.com:8443/video/1234',
    'https://player.vimeo.com/channels/1234',
    'not a URL',
  ])('rejects %s', (input) => {
    expect(parseEmbedUrl(input)).toBeNull();
  });
});
