# Stillmark

A static image gallery for your photos. Browse by date or tag, open images and their sources, or save stars in your browser. No accounts, backend, or database.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fushiradineth%2Fstillmark&project-name=stillmark&repository-name=stillmark)

![Stillmark demo: browsing the timeline and tags, opening a photo, saving stars, and searching with the command palette](docs/preview.gif)

Recorded from the app with [example photos](docs/preview-credits.md). Your gallery starts empty.

## Set up with an agent

Open your clone in your coding agent and paste this prompt. It points to the [deployment skill](.agents/skills/deploy-stillmark/SKILL.md) included in the repo.

```text
Set up my Stillmark gallery. Read AGENTS.md and follow .agents/skills/deploy-stillmark/SKILL.md.
Ask where my photos are and which host to use if I haven't specified them.
Preview the production build, then help me deploy it to my own account.
```

## Set up manually

[Create a repo from this template](https://github.com/ushiradineth/stillmark/generate), then clone your copy. If you cloned the template directly, point `origin` to a repository you own before pushing. Use Node.js 24 and the pnpm version in `package.json`. If you don't have pnpm, run `corepack enable` first.

```sh
git clone https://github.com/YOUR-NAME/YOUR-REPO.git
cd YOUR-REPO
pnpm install --frozen-lockfile
pnpm dev
```

Use **Timeline** to browse by when images were added, **Tags** to browse by subject, and **Starred** to revisit saved images. Press **⌘/Ctrl K** to search or jump to a page. In the viewer, use **←/→** for adjacent images and **Esc** to return to the gallery. The viewer links to each image’s source.

## Add your photos

The template starts empty. Gallery owners add photos; visitors can browse and save stars but cannot upload to the gallery.

1. Add your own files under `public/photos/`, or upload them to your [R2 bucket](#use-r2-for-photos) from the Cloudflare dashboard.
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

## Deploy

Stillmark works on any static host. Run `pnpm build` and serve `dist/`. No rewrite rules are required: gallery pages and image links use URL fragments.

### GitHub Pages

1. Push your changes to your GitHub repository. It must be public, or on a GitHub plan that supports Pages for private repositories.
2. In **Settings → Pages**, set the source to **GitHub Actions**. If you use R2, add `VITE_IMAGE_BASE_URL` under **Settings → Secrets and variables → Actions → Variables**.
3. In **Actions**, select **Deploy to GitHub Pages → Run workflow** and choose `main`. Open the site URL shown by the deploy job. Once Pages is enabled, pushes to `main` redeploy it.

The same build works at `https://YOUR-NAME.github.io/YOUR-REPO/`; you don't need to set the repository name in Vite.

### Vercel

Use **Deploy with Vercel** above to create a copy in your own Git account, or import your repository in Vercel if you already customized it. The included `vercel.json` installs the pinned pnpm version and builds `dist/`. If you use R2, set `VITE_IMAGE_BASE_URL` in the Vercel project's environment variables before building.

### Cloudflare Pages with R2

Connect your repository to **Cloudflare Pages**. Select no framework preset, set the build command to `pnpm build`, and use `dist` as the output directory. Use the **v3** build image and set `PNPM_VERSION` to `11.17.0`; `.node-version` selects Node.js 24. If you use R2, set `VITE_IMAGE_BASE_URL` in the Pages project's build environment.

### Use R2 for photos

R2 can serve photos while the site itself runs on any of the hosts above. Create a bucket, [connect a public custom domain](https://developers.cloudflare.com/r2/buckets/public-buckets/#connect-a-bucket-to-a-custom-domain), and upload only photos you intend to make public. Set `VITE_IMAGE_BASE_URL` to that domain (for example, `https://images.example.com`) and rebuild. For local testing, copy `.env.example` to `.env.local` and set the same value.

If the URL is unset, the gallery uses the files you added under `public/`. For production caching, use the R2 custom domain rather than `r2.dev`. `VITE_*` values are public; never put R2 credentials there.

## Checks

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm preview
```

The tests cover catalog validity, date and tag ordering, pagination, search, deep links, local stars, and asset paths. Preview the production build to check the viewer, theme and keyboard controls on desktop and mobile.

## License

Stillmark’s code is available under the [MIT License](LICENSE). The README demo photos have [separate credits and licensing](docs/preview-credits.md).
