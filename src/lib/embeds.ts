export const embedHostnames = ['www.youtube-nocookie.com', 'player.vimeo.com'] as const;

export function parseEmbedUrl(input: string): { src: string } | null {
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return null;
  }

  const [youtube, vimeo] = embedHostnames;
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;

  if (url.hostname === youtube) {
    const id = url.pathname === '/watch'
      ? url.searchParams.get('v')
      : /^\/embed\/([\w-]{11})$/.exec(url.pathname)?.[1];
    return id && /^[\w-]{11}$/.test(id) ? { src: `https://${youtube}/embed/${id}` } : null;
  }

  if (url.hostname === vimeo) {
    const id = /^\/video\/(\d+)$/.exec(url.pathname)?.[1];
    return id ? { src: `https://${vimeo}/video/${id}` } : null;
  }

  return null;
}
