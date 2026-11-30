# Stillmark

Stillmark is a static React/Vite gallery. It has no login, server, or database. Images and tags come from [`src/content/gallery.ts`](src/content/gallery.ts), which starts empty. Stars and theme preferences stay in the browser.

## Set up and check

Use Node.js 24 (`.node-version`) and the pnpm version pinned in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Follow [Add your photos](README.md#add-your-photos) to add the owner's images, source links, and tags. Serve them from `public/` or from a public R2 URL set in `VITE_IMAGE_BASE_URL`. Put only public values in `VITE_*` variables. Don't add demo photos to the default gallery or upload controls for visitors.

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm preview
```

## Deploy

Follow the repo-local [deploy-stillmark skill](.agents/skills/deploy-stillmark/SKILL.md) for GitHub Pages, Vercel, or Cloudflare Pages. The static output is `dist/`. Keep relative asset paths and hash-based navigation so the same build works at a project subpath without rewrites.

Verify a production preview before publishing. Use the gallery owner's repository and hosting account, and don't enable hosting, upload photos, or publish unless they asked you to.
