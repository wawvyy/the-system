# Handoff: update "The System" in wawvyy/the-system (v2: Story update)

Commit the contents of `system-app/` from `TheSystem.zip` to the root of `wawvyy/the-system` on `main`.
**Overwrite the existing files** and add the new one. Do not modify the code.

Changed / new files:
- `story.js` (NEW): Act I story content
- `app.js`: story engine, fights, Story tab, resolve/dread hooks
- `art.js`: character portraits + lantern art
- `app.css`: story, reader and fight styles
- `index.html`: Story tab + loads story.js
- `sw.js`: cache bumped to `the-system-v2` (required so installed phones pick up the update)
- `HANDOFF.md`: this file

Commit message: `Story update: Act I, fights, bonds, dread`

The existing Pages workflow redeploys automatically on push. On the iPhone, open the app,
close it fully, and reopen it. The new version loads on the second launch, and saved progress is kept.
