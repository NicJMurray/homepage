# Deployment

## Homepage configuration

- GitHub source: `NicJMurray/homepage`
- Cloudflare Pages project: `homepage`
- Production branch: `main`
- Root directory: repository root
- Build command: `npm run build`
- Build output directory: `dist`
- Custom domains: `njmurray.com`, `www.njmurray.com`

The build validates the page and catalog, then stages only the homepage, custom 404, robots file, sitemap, headers, redirects, project catalog, and editor script. A Cloudflare zone redirect forwards `www.njmurray.com` to `https://njmurray.com`. The Pages adapter in `_worker.js` redirects the production Pages hostname and passes other requests to the static assets binding. Both redirects preserve paths and query strings. The homepage sitemap lists the canonical homepage. Subdomain projects manage their own sitemaps. Do not use `..` or the repository root as the output directory: that can expose source files and dependencies, and can exceed Pages limits.

## Publishing through GitHub

Commit and push checked changes to `main`. The connected Pages project builds the source commit and serves the resulting `dist` output. Expect a short build and deployment delay rather than an instantaneous update.

A deployment is verified only after Cloudflare reports success for the pushed commit and the custom domain serves the expected content using normal DNS. For a failing build, inspect its log and fix the source or build settings. A manual upload is a recovery tool, not proof that Git auto-deployment is working.

## Other apps

`projects.json` maps all sites to their repositories and Cloudflare projects. The homepage links to stable app domains, so each app can deploy independently without copying its code into this repository.

The homepage, playlists gallery, and photography use Pages Git integrations. Playlist Finder stays on the existing `spotify-playlist-finder-v2` Pages project to preserve its encrypted Google credentials; its GitHub Actions deployment uses an encrypted Cloudflare token. The three Workers use the same GitHub Actions publishing pattern. All four pipelines completed successful production deployments on 23 October 2026 after their deployment credentials were configured. Check each app's own `DEPLOYMENT.md` and the current Actions/dashboard status for future deployments.

Photography is served at `https://photography.njmurray.com/` from `NicJMurray/photography`. This homepage forwards `/photography` and `/photography/*` there with 302 redirects and does not upload the legacy gallery copy.

## Manual recovery only

With a local Wrangler sign-in, `npm run publish` builds the same `dist/` directory and uploads it to the existing `homepage` project. Commit the source first so that the deployment has an exact Git revision. Prefer fixing the Git build path for ongoing updates. Credentials must never be added to Git.

## Retained legacy resources

The `playlists` Direct Upload Pages project remains a fallback without a custom domain. The older Workers `playlist-finder-proxy` and `spotify-playlist-finder-v2` are retained; the current Finder uses its Pages Functions instead. Do not delete or redeploy these legacy resources as part of ordinary app updates.

`NicJMurray/NDVIChina` contains historical Python research scripts rather than a website. It has no Cloudflare deployment and is not included in the live app catalog.

Fresh Tracks runs as the `fresh-tracks` Worker at `fresh.njmurray.com`, with D1 snapshots and public Spotify previews. Its source is in `NicJMurray/fresh-tracks` on `main`. GitHub Actions automatically builds, tests, and deploys code and static assets using an encrypted deployment token. This pipeline was verified on 25 October 2026 against the exact pushed commit and live domain. Database schema changes are applied separately through a D1-capable connection; see the app deployment notes.


## Finance

The housing simulator is maintained in `NicJMurray/housing` and served at `finance.njmurray.com`. The homepage only adds the Finance navigation, card and catalog entry; it does not bundle the app.

Housing uses the existing Pages Git integration with build command `npm run build` and output directory `dist`. It is a static-app exception to the general preference for new Workers projects, keeping the existing authorized Git deployment path without a separate Workers Builds credential.


## Food

The recipe bank is maintained in `NicJMurray/recipes` and served at `recipes.njmurray.com`. Its Git-connected Pages project is `recipes`, using `npm run build && npm run check` and output directory `dist`. This static-only app uses the existing Pages GitHub authorization, avoiding a separate Workers Builds deployment credential. The homepage keeps only its Food navigation, Recipes card and catalog entry.


## Paperclip

Paperclip is maintained in `NicJMurray/paperclip` and served at `paperclip.njmurray.com`. Its Android app saves links, text and images to a private D1 inbox; a scheduled ChatGPT task categorises and publishes the collection weekly. The homepage keeps only the Tech card and catalog entry.

The app uses the existing Pages GitHub authorisation with an advanced-mode Worker and D1, build command `npm run build && npm test`, output `dist`, and preview builds disabled. This avoids a separate Workers Builds deployment token that is unavailable through the current connection. Public routes return only processed records; the inbox and device credentials stay private.

## Shared editor

The homepage stays static and needs no additional Cloudflare secrets or bindings. Its allowlisted build now includes `homepage-admin.js`, which calls the existing recipes application at `/api/shared/content/homepage` for public saved text and authenticated updates. Login UI and styles are shared from `https://recipes.njmurray.com/shared-admin.{js,css}`. Publish the recipes shared API before the homepage editor so the login and content endpoints are available. The API allows the exact production homepage origins (`https://njmurray.com` and `https://www.njmurray.com`); preview URLs do not gain edit access.

Saved text belongs to D1, so source deployments do not reset it. Public visitors need no login. Future content keys must be added deliberately to both the page and the server allowlist. The JavaScript adds no credentials to local storage or source files.

## 90 Minutes

The Tech card links to the Android app’s download page at `90minutes.njmurray.com`. It is a separate Workers Static Assets deployment named `90minutes` and publishes a source archive beside the release. The homepage build contains only the card and catalog entry.

## Threepipe News

The Tech card points to `3p.njmurray.com`, attached to the existing ChatGPT Sites project for Threepipe News. Cloudflare DNS uses the Sites-provided DNS-only CNAME and domain verification TXT records. Feed content, ratings, reports and the original hosted URL remain with the same Sites project. Manage this deployment through Sites; the homepage build only includes the link.
