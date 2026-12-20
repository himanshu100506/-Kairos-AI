import { createElement, StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'

const vite = await createServer({
  appType: 'custom',
  server: { middlewareMode: true },
})

try {
  const [{ default: LandingPage }, { default: BuilderPage }] = await Promise.all([
    vite.ssrLoadModule('/src/App.jsx'),
    vite.ssrLoadModule('/src/pages/Builder.jsx'),
  ])
  const pages = [
    { path: 'dist/index.html', component: LandingPage },
    { path: 'dist/builder/index.html', component: BuilderPage },
  ]

  for (const page of pages) {
    const html = await readFile(page.path, 'utf8')
    const markup = renderToString(createElement(StrictMode, null, createElement(page.component)))
    const prerendered = html.replace('<div id="root"></div>', `<div id="root">${markup}</div>`)
    if (prerendered === html) throw new Error(`Could not find the app root in ${page.path}.`)
    await writeFile(page.path, prerendered)
  }
} finally {
  await vite.close()
}
