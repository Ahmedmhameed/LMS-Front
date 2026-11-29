import { configDefaults, defineConfig } from 'vitest/config'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { loadEnv, type Plugin } from 'vite'
import { embedHostnames } from './src/lib/embeds.js'
import brand from './src/config/brand.json' with { type: 'json' }

function brandMetadata(): Plugin {
  const fields: Record<string, string> = {
    __BRAND_NAME__: brand.name,
    __BRAND_TAGLINE__: brand.tagline.ar,
    __BRAND_FAVICON__: brand.favicon,
  }
  const escaped: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
  return {
    name: 'moodls-brand',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.replace(/__BRAND_(?:NAME|TAGLINE|FAVICON)__/g, (field) =>
        fields[field].replace(/[&<>"]/g, (character) => escaped[character])),
    },
  }
}

const framePolicy = `frame-src ${embedHostnames.map((host) => `https://${host}`).join(' ')}`

// https://vite.dev/config/
function contentSecurityPolicy(apiBase: string): { policy: string; plugin: Plugin } {
  const api = new URL(apiBase, 'https://same-origin.invalid')
  if (!['http:', 'https:'].includes(api.protocol)) {
    throw new Error('VITE_API_BASE_URL must use HTTP or HTTPS')
  }
  const apiOrigin = api.origin === 'https://same-origin.invalid' ? '' : ` ${api.origin}`
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    'font-src https://fonts.gstatic.com',
    "img-src 'self' data: blob:",
    `connect-src 'self'${apiOrigin}`,
    framePolicy,
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')

  return {
    policy,
    plugin: {
      name: 'moodls-csp',
      apply: 'build',
      transformIndexHtml: () => [{
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
        injectTo: 'head-prepend',
      }],
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const { policy, plugin } = contentSecurityPolicy(env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1')
  return {
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
      headers: { 'Content-Security-Policy': framePolicy },
    },
    preview: {
      headers: { 'Content-Security-Policy': `${policy}; frame-ancestors 'none'` },
    },
    plugins: [
      brandMetadata(),
      plugin,
      tailwindcss(),
      react(),
      babel({ presets: [reactCompilerPreset()] })
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    test: {
      exclude: [...configDefaults.exclude, '.kilo/worktrees/**'],
      environment: 'jsdom',
      setupFiles: ['./tests/setup.ts'],
      globals: true,
      css: false,
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('react') || id.includes('react-dom') || id.includes('react-router-dom')) {
                return 'vendor-react';
              }
              if (id.includes('lucide-react')) {
                return 'vendor-icons';
              }
              if (id.includes('@tanstack')) {
                return 'vendor-query';
              }
            }
          },
        },
      },
    },
  }
})
