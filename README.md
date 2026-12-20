# Kairos AI | Free Resume Builder

A frontend-only resume builder built with React and Vite. Resume content is autosaved in the current browser's local storage; it is never uploaded.

## Run locally

```sh
npm install
npm run dev
```

Create and preview a production build with:

```sh
npm run build
npm run preview
```

The build prerenders the landing page to `dist/index.html` and the builder to `dist/builder/index.html`. Vite base is `/` for the custom domain at the root.

## Resume data

Use the builder's JSON controls to export or import a resume. The PDF action opens the browser print dialog; select “Save as PDF” for a downloadable A4 document.

## Deploying

The GitHub Actions workflow deploys the `dist` folder to GitHub Pages on every push to `main`.

1. In the repository, open **Settings → Pages** and select **GitHub Actions** as the build and deployment source.
2. Set the custom domain in **Settings → Pages** to the apex hostname configured in `vite.config.js`.
3. At your DNS provider, point the apex (`@`) to GitHub Pages with these A records: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`.
4. Add a `www` CNAME pointing to `<OWNER>.github.io`, replacing `<OWNER>` with the GitHub account or organization that owns the repository.
5. Wait for DNS verification, then enable **Enforce HTTPS** in **Settings → Pages**.
6. Submit the generated `sitemap.xml` in Google Search Console.

The site URL is configured once in `vite.config.js`; the build uses it to generate canonical and social metadata, `sitemap.xml`, and `robots.txt`.
