---
name: deploy-stillmark
description: Configure a Stillmark clone with the owner's photos and deploy the static gallery to GitHub Pages, Vercel, or Cloudflare Pages. Use for first-time setup or publishing a changed gallery.
---

# Deploy Stillmark

1. Read [AGENTS.md](../../../AGENTS.md) and check the working tree and git remote. If the user hasn't said, ask which host to use and where the photos are. Publish from the owner's repository, not the upstream template. Leave the catalog empty if no photos were provided.
2. Follow [Add your photos](../../../README.md#add-your-photos). Use the owner's files in `public/` or their R2 object keys and a public `VITE_IMAGE_BASE_URL`. Keep image IDs stable, use real original-source links, and ask for missing source details instead of inventing them. Only add or upload images that the owner wants public. Never put R2 credentials in client configuration.
3. Use the setup and check commands in `AGENTS.md`. Open the production preview; check that images load, source links are correct, and opening or reloading an image works. If the owner supplied no photos, verify the empty view instead.
4. Follow the host-specific setup in the README:
   - [GitHub Pages](../../../README.md#github-pages): choose **GitHub Actions** as the Pages source, then run **Deploy to GitHub Pages**. Set any public image base URL as an Actions variable. No rewrites or hardcoded repository base path are needed.
   - [Vercel](../../../README.md#vercel): import the owner's repository. `vercel.json` supplies the install command, build command, and `dist` output. The README button is a shortcut for a new copy, not for an existing customized repository.
   - [Cloudflare Pages](../../../README.md#cloudflare-pages-with-r2): connect the owner's repository and build into `dist`. R2 is optional for hosting the images, regardless of where the site is deployed.
5. If the user has authorized publication, check the URL from the host after deployment. Verify asset loading and a direct image link after reload, then report the URL. If you can't publish or verify it, say which step the owner needs to complete. Let the owner handle sign-in and deployment approvals; don't ask them to put credentials in chat.
