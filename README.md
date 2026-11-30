# Stillmark

A static image gallery for browsing a collection by date or by subject. It has no accounts, server, or database. Stars and theme preferences stay in the browser that saved them.

## Run locally

Use Node.js 24 and the pnpm version in `package.json`.

```sh
pnpm install
pnpm dev
```

Use **Timeline** to browse by when images were added, **Tags** to browse by subject, and **Starred** to revisit saved images. Press **⌘/Ctrl K** to search or jump to a page. In the viewer, use **←/→** for adjacent images and **Esc** to return to the gallery. The viewer links to each image’s source.

## Add your photos

The template starts empty. Gallery owners add photos; visitors can browse and save stars but cannot upload to the gallery.

1. In your Cloudflare dashboard, open **R2 Object Storage**, select your bucket, and upload a photo. For R2 setup, see [the deployment steps below](#deploy-on-cloudflare-pages-with-r2). To try the gallery without R2, put your own file under `public/photos/` instead.
2. Add an entry to `images` in [the catalog](src/content/gallery.ts). Use the exact R2 object key (such as `photos/my-photo.webp`) or the path relative to `public/` if you’re serving local files. Add a `thumbnailKey` if you have a smaller version.
3. Commit the catalog and rebuild. Uploading a file alone does not publish it to the gallery; the catalog tells Stillmark which images to show.

Example catalog entry (replace these values with your own):

```ts
{
  id: 'my-photo',
  title: 'Window study',
  alt: 'Sunlight through a tall window onto a stone floor',
  addedOn: '2026-11-30',
  tagIds: [],
  objectKey: 'photos/my-photo.webp',
  width: 1600,
  height: 1200,
  source: { url: 'https://example.com/my-photo', name: 'My site' },
}
```

Use stable IDs with lowercase letters, digits, and hyphens. Changing an ID breaks old links and disconnects existing stars. Set `source.url` to the original publication (or the full-size photo URL for your own unpublished work) and add `photographer` when known.

To group photos by subject, add tags to the catalog’s `tags` list and put their IDs in `tagIds`. An image can appear under several tags without duplicating its Timeline entry. Its first tag appears on the Timeline card. The list controls tag order, and each tag can have its own optional `startedOn` date.

Change the archive heading in [`src/config.ts`](src/config.ts), the browser title in [`index.html`](index.html), and the colors and fonts in [`src/styles/theme.css`](src/styles/theme.css).

## Deploy on Cloudflare Pages with R2

Stillmark works on any static host. Run `pnpm build` and serve `dist/`. No rewrite rules are required: gallery pages and image links use URL fragments.

1. Connect your repository to **Cloudflare Pages**. Select no framework preset, set the build command to `pnpm build`, and use `dist` as the output directory. Use the **v3** build image and set `PNPM_VERSION` to `11.17.0`; `.node-version` selects Node.js 24.
2. To serve photos from R2, create a bucket and [connect a public custom domain](https://developers.cloudflare.com/r2/buckets/public-buckets/#connect-a-bucket-to-a-custom-domain). Only upload photos you intend to make public.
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
