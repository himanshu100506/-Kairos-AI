import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { createReadStream, statSync } from 'node:fs'
import { resolve } from 'node:path'

export const SITE_URL = 'https://kairosai.co.in'
const root = process.cwd()
const distDir = resolve(root, 'dist')

// True when the request path points at a real file inside dist/.
function isStaticFile(path) {
  try {
    const file = resolve(distDir, '.' + decodeURIComponent(path))
    if (!file.startsWith(distDir)) return false
    return statSync(file).isFile()
  } catch {
    return false
  }
}

function siteAssets() {
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE_URL}/</loc></url>
  <url><loc>${SITE_URL}/builder/</loc></url>
</urlset>
`
  const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`
  const notFound = resolve(root, 'public/404.html')

  return {
    name: 'kairos-site-assets',
    transformIndexHtml(html) {
      return html.replaceAll('__SITE_URL__', SITE_URL)
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots })
    },
    configurePreviewServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = new URL(request.url || '/', 'http://localhost').pathname
        const isHtmlRequest = request.method === 'GET' && request.headers.accept?.includes('text/html')
        if (path === '/builder' && isHtmlRequest) {
          response.statusCode = 308
          response.setHeader('location', '/builder/')
          response.end()
          return
        }
        const knownPaths = ['/', '/index.html', '/builder/', '/builder/index.html']
        if (!isHtmlRequest || knownPaths.includes(path) || isStaticFile(path)) {
          next()
          return
        }
        response.statusCode = 404
        response.setHeader('content-type', 'text/html; charset=utf-8')
        createReadStream(notFound).pipe(response)
      })
    },
  }
}

export default defineConfig({
  base: '/',
  appType: 'mpa',
  plugins: [react(), siteAssets()],
  build: {
    rollupOptions: {
      input: [
        resolve(root, 'index.html'),
        resolve(root, 'builder/index.html'),
      ],
    },
  },
})