# The System — offline life RPG for iPhone

Daily quests, gates, a shadow army you bind yourself. Everything runs on your phone:
no account, no server, no network after the first load.

## Install on iPhone (recommended: home-screen app)

1. Make a new GitHub repo and push this folder to `main`.
2. Repo → **Settings → Pages → Source: GitHub Actions**. The included workflow deploys it.
3. On your iPhone, open the Pages URL in **Safari** → Share → **Add to Home Screen**.
4. Open it from the home screen once while online. After that it works fully offline.

Home-screen web apps keep their own storage and are not subject to Safari's 7-day
data cleanup. Still, use **Settings (gear on Status) → Export backup** now and then.

## Optional: native IPA for AltStore / SideStore

Actions → **Build unsigned IPA** → Run workflow → download `TheSystem.ipa` from the run,
then sideload it. Free Apple ID signing expires every 7 days, so the home-screen install
is less hassle day to day.

## How it plays

| Thing | What it is |
|---|---|
| **Daily quests** | Repeating habits. Pick which days they run. Clear all of them for a bonus. Streaks add up to +50% XP. Missed quests cost gold at midnight. |
| **Gates** | One-off tasks and goals, ranked E → S by size. Clearing one gives XP, gold and shade essence. |
| **Shades** | Every 3 essence (and every 7-day perfect streak) a procedurally generated shade appears. Hold to bind it. No two are alike. |
| **Level & rank** | Every level gives 3 stat points to assign. Rank goes E → D → C → B → A → S at Lv 10/20/35/50/70. |
| **Shop** | Your own real-life rewards, bought with gold. |
| **Titles** | 14 achievements; equip one to show it on your status. |

Sound and haptics can be turned off in Settings. Haptics need iOS 18+.

## Files

`index.html` shell · `app.css` look · `app.js` game logic · `art.js` procedural art
(gates, shades, daily vista, rank sigils) · `sw.js` offline cache · `fonts/` Chakra Petch
and Share Tech Mono (SIL OFL 1.1).
