# Tide Hoarders • Polar Crown

Run with Node.js 22 or newer. No npm dependencies.

    node server.js

Open http://localhost:8080 on the host. On another device on the same trusted Wi-Fi, use the host's local IP with port 8080. Select Online duel → Host room and give the other player the six-character code. They select Online duel → Join room. Quick match pairs the next two guests. Both players use WASD or touch. The server runs a shared 60 Hz simulation, sending snapshots via SSE. A pause stops both players for up to 30 seconds. Disconnect ends the duel. No account or chat required.

## Game
Campaign has 20 stages, 10 themes and 5 boss encounters. Collect fish, jump from a ledge to your home and enter the colored door. Bank the target, reach the wave count and defeat the seal if present. Slide through the seal to hurt it. Bank streaks give bonuses. Boots add weight. Avoid falling ice, orbs and high tides. S / M / B pickups grant shield, magnet and boost. Workshop upgrades apply only to campaign. Local and CPU duels are best of three. Online matches are single rounds. Ties enter overtime for up to 30 seconds. Records and unlocks save locally in this browser.

P1: A/D move, W jump, S slide. Local P2: arrow keys. P/Escape pause, M mute. Touch users play in landscape.

## Deployment
Serve one persistent Node instance behind HTTPS, with streaming enabled and proxy buffering disabled for /stream. PORT defaults to 8080. The server serves public/ and the multiplayer endpoints. For a separate static host, put the HTTPS server origin (no trailing slash) in public/js/config.js SERVER before uploading public/ contents. GitHub Pages alone cannot run server.js. Rooms are temporary in memory. Before public launch configure request and connection limits and restrict CORS to approved game origins. Test under expected player load. This is a casual guest game without ranked accounts or reconnect support.

For Y8, fill in APP_ID and GAME_ID in public/js/config.js and configure the survival leaderboard. Test the HTTPS server from the hosted game and request platform review. No live Y8 configuration, cloud saves or server hosting is included.

## Tests
Run node tests/check.js. Start the server with PORT=8099 node server.js and run node tests/network.js from a second terminal.
