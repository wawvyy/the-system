# Handoff: push "The System" to GitHub and deploy with Pages

## What this is
`TheSystem.zip` holds a finished, static, offline Progressive Web App (PWA) for iPhone: a gamified habit and task app. It uses plain HTML/CSS/JS with no build step and no dependencies. The app was already tested on an iPhone-sized viewport with no console errors. **Do not change the app code.** Your job is only to get it into a GitHub repo and deploy it.

## Task
1. Unzip `TheSystem.zip`. The app files are inside the `system-app/` folder.
2. Commit **the contents of `system-app/`** to the **root** of the repo `<USERNAME>/the-system` on branch `main`. Leave out the `system-app/` folder itself. Keep the exact folder structure:
   ```
   index.html  app.css  app.js  art.js  sw.js  manifest.webmanifest
   README.md  HANDOFF.md
   fonts/   (4 .woff2 files — binary, commit as-is)
   icons/   (icon-180.png, icon-192.png, icon-512.png — binary)
   .github/workflows/pages.yml
   .github/workflows/ios-ipa.yml
   ```
   Make sure the hidden `.github/` folder is included. Pushing it requires the **workflows** permission.
3. Commit message: `Initial commit: The System PWA`
4. Tell the user to enable Pages: repo → **Settings → Pages → Source: GitHub Actions**. The workflow `pages.yml` then deploys on every push to `main`.
5. Give the user the resulting URL: `https://<USERNAME>.github.io/the-system/`

## Notes
- All paths in the app are relative, so it works from a `/the-system/` subpath as-is.
- `sw.js` caches the app for offline use. If you ever change files, bump `CACHE = 'the-system-v1'` to a new version so phones pick up the update.
- `ios-ipa.yml` is optional and manual-only (`workflow_dispatch`). It builds an unsigned IPA through Capacitor on a macOS runner for AltStore/SideStore. It has **not been run yet**. If the user asks for it and it fails, the likely causes are Capacitor CLI flag changes or whether the generated project uses `App.xcworkspace` or `App.xcodeproj`. The script already handles both.
- Install on iPhone: open the Pages URL in Safari → Share → Add to Home Screen → open it once while online. After that it works fully offline.
