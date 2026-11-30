# Stillmark

A static image gallery for browsing a collection by date or by subject. It has no accounts, server, or database. Stars and theme preferences stay in the browser that saved them.

## Run locally

Use Node.js 24 and the pnpm version in `package.json`.

```sh
pnpm install
pnpm dev
```

Use **Timeline** to browse by when images were added, **Tags** to browse by subject, and **Starred** to revisit saved images. Press **⌘/Ctrl K** to search or jump to a page. In the viewer, use **←/→** for adjacent images and **Esc** to return to the gallery. The viewer links to each image’s source.

## Make it your own

- Edit [the catalog](src/content/gallery.ts). Use stable IDs with lowercase letters, digits, and hyphens. Give each image alt text, an `addedOn` date (`YYYY-MM-DD`), dimensions, and a `source` URL and name. Add `photographer` when known. Changing an ID breaks old links and disconnects existing stars.
- List the image’s tags in `tagIds`; the first appears on its Timeline card. An image can appear under several tags without duplicating its Timeline entry. Tag order comes from the `tags` list. Each tag can have its own optional `startedOn` date.
- Set `objectKey` to the full-size photo path, and optionally `thumbnailKey` to a smaller version. Keys are relative to `public/` or to the configured CDN base URL. Use the source URL for the original publication, not the thumbnail.
- Change the archive heading in [`src/config.ts`](src/config.ts), the browser title in [`index.html`](index.html), and the colors and fonts in [`src/styles/theme.css`](src/styles/theme.css).

The included collection has 24 photos and 9 tags. See [photo credits](PHOTO-CREDITS.md) for attribution and reuse limits; replace the reference photos with your own before redistributing your version.

## Deploy on Cloudflare Pages with R2

Stillmark works on any static host. Run `pnpm build` and serve `dist/`. No rewrite rules are required: gallery pages and image links use URL fragments.

1. Connect your repository to **Cloudflare Pages**. Select no framework preset, set the build command to `pnpm build`, and use `dist` as the output directory. Use the **v3** build image and set `PNPM_VERSION` to `11.17.0`; `.node-version` selects Node.js 24.
2. To serve photos from R2, create a bucket and [connect a public custom domain](https://developers.cloudflare.com/r2/buckets/public-buckets/#connect-a-bucket-to-a-custom-domain). Upload the full-size and thumbnail files with their manifest keys intact. For example, `public/photos/curved-stair.webp` is uploaded as `photos/curved-stair.webp`.
3. Set `VITE_IMAGE_BASE_URL` to the custom domain (for example, `https://images.example.com`) in Pages and rebuild. For local testing, copy `.env.example` to `.env.local` and set the same value. This setting is public; never put R2 keys or secrets in `VITE_*` variables.

If the URL is unset, the gallery serves the photos included in `public/`. Use the R2 custom domain for production caching; R2’s `r2.dev` URL is for development. Keep credits and any required photo licenses with the deployed collection.

## Checks

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm preview
```

The tests cover catalog validity, date and tag ordering, pagination, search, deep links, local stars, and asset paths. Preview the production build to check the viewer, theme and keyboard controls on desktop and mobile.
