# Handoff: update "The System" in wawvyy/the-system (v3: stat levels, inventory, longer story)

Commit the contents of `system-app/` from `TheSystem.zip` to the root of `wawvyy/the-system` on `main`.
**Overwrite existing files and add the new ones.** Do not modify the code.

New files: `story2.js`, `story3.js`
Changed: `app.js`, `art.js`, `app.css`, `index.html`, `story.js`, `sw.js` (cache bumped to `the-system-v3`; required so installed phones update), `HANDOFF.md`

Commit message: `v3: per-stat levels, inventory and gear, Act I rewritten (~5-10 min chapters)`

Pages redeploys automatically on push. On the iPhone: open the app, fully close it, reopen it.
Existing saves migrate automatically: current stat values are kept, and any unspent stat points become Attribute Crystals.
