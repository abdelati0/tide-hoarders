# Tide Hoarders • Polar Crown V6

Play with Node.js 22 or newer; no npm dependencies.

```sh
npm start
```

Open http://localhost:8080. Two devices on a trusted Wi-Fi can use the host's local IP and port 8080. For internet play, serve this app over HTTPS.

## What's new in V5

- **Learn to play:** five interactive steps teaching movement, fish collection, the ledge-to-bank jump, sliding and tide survival. First-time Campaign players start here; replay training at any time.
- **Campaign:** 20 stages/10 themes retained, with fragile and regenerating shelves, thermal vents, shifting bank doors, riptides and dynamic final-boss platforms. The five bosses have distinct attacks and readable recovery/guarded windows.
- **Daily challenge:** a UTC-date-seeded 90-second challenge with identical conditions for all guests, no campaign upgrades, local personal best and a translucent best-run ghost. The Node server re-simulates submitted input replays to calculate scores rather than trusting supplied points. The top 50 anonymous guest records reset daily; configure DAILY_FILE to persist them across server restarts. This is a casual leaderboard, not a ranked anti-cheat service.
- **Multiplayer:** duel and co-op (local shared keyboard or online); co-op requires a combined target and both players must survive. Same-room online rematch by mutual consent. Both players can quick match or join through a six-character room code. The server owns simulation at 60 Hz and sends snapshots over SSE.
- **Feedback:** wave countdown, colored warning overlay, boss phase labels, fish-bank bursts, slide trails, readable HUD, and simplified menu. Workshop, unlockable hats, Survival, Vs CPU and local best-of-three are retained. V4 saves migrate through the same browser storage key. V6 adds bronze/silver/gold stage medals without changing difficulty or requiring ads.

P1: A/D move, W jump, S slide. Local P2: arrow keys. P/Escape pauses, M mutes. Mobile play in portrait or landscape; online and single-player use touch controls. Local two-player modes require a keyboard.

## Deployment & Y8

Run one persistent Node instance behind HTTPS; enable streaming and disable proxy buffering for /stream. PORT defaults to 8080. For a separate static host, put the HTTPS server origin (no trailing slash) in public/js/config.js SERVER before uploading public/ contents. GitHub Pages alone cannot run server.js. For Node hosts, set `ALLOWED_ORIGINS` to a comma-separated list of approved origins (default `*` for development). The server limits room creation and daily submissions, and caps rooms and request sizes. Optional `DAILY_FILE` should point to an existing writable persistent volume directory plus filename, e.g. `/data/daily.json`. No private keys, accounts or user chat are needed; rooms are temporary. Test expected player load and add proxy-level abuse controls before public launch.

For Y8, enter your APP_ID and GAME_ID in public/js/config.js, configure the `survival` leaderboard in the developer portal, and test SDK/HTTPS hosting on the platform. The Daily leaderboard uses this game's Node server separately. Guest play works with SDK absent or unconfigured. No live Y8 configuration or public multiplayer server is included.

## Tests

```sh
npm test
```

This runs the original 20-stage simulation, V5 tutorial/boss/fragile-platform/co-op/daily checks, and a server integration test covering same-room rematch, co-op quick match and replay validation. The integration test binds port 18109. For the original connection suite, run `PORT=8099 node server.js` in one terminal, then `node tests/network.js` in another.

## V6 mobile and monetization
- Portrait and landscape are both playable; landscape gives the best view. On-screen controls use independent touch pointers and sit outside the arena instead of covering fish or hazards. Touch pause and online room-code copy are provided. Online focus loss pauses only that player's controls and sound; the match continues.
- Ten original AI-generated illustrated world backgrounds (two compressed WebP atlases), detailed procedural fallback scenery, shaded penguins, fish, ice and banks. Static backdrop caching bounds rendering costs. Battery saver is default on touch devices (30 fps rendering, simulation remains at 60 Hz); switch Graphics to High in Settings.
- Ads use only the Y8 SDK. When configured and ready, interstitials are requested on button presses at starts and between levels/finished matches; never on active gameplay or synchronized online rematches. Ad callbacks mute audio and suppress controls. Empty/capped/error ad requests leave players able to continue. Optional campaign-result reward is +15 workshop coins after confirmed viewing; not needed to play, not added to daily or competitive scores.
- In Y8 Developer Portal create/open Tide Hoarders, copy its App ID and Game ID into public/js/config.js, link the AdSense for Platforms account using Y8's monetization process, and test with Y8 draft/test advertisements. Only actual viewed ads grant rewards; do not test using live ads. This build does not contain your publisher ID or activate live monetization. Confirm eligibility and age-appropriate advertising settings with Y8 before release, particularly if the audience includes children. Avoid personalized advertising to children; do not treat SDK integration as a guarantee of compliance. Set REWARDED_ADS:false or ADS_ENABLED:false in config.js if required by the platform's audience classification.
- For Y8 upload, ZIP the contents of public/ (index.html at archive root), configure a separate HTTPS Node backend for online play as described above. Separate uploads and live account linking need platform access.

V6 verification: npm test includes mocked SDK initialization, skipped and failed ad requests, reward completion and disabled ads. Separate Chromium browser smoke checks covered portrait and landscape layout, genuine multitouch inputs, two online clients, local-only online pause, all ten illustrated backgrounds, and a mocked ad lifecycle from actual Campaign/Next stage buttons. Physical Android/iOS and live Y8 SDK/AdSense approval remain to be tested. Declare AI-assisted artwork accurately during Y8 submission.
