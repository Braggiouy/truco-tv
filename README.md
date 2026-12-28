<h1 align="center">Truco TV</h1>

<p align="center">
  Truco for the living room: the table is on the TV and your cards are on your phone.<br />
  Argentinian and Uruguayan rules, for two or four players.
</p>

## Where it stands

- [x] Rules engine for both versions
- [ ] Rooms, phone page and TV page, playable 1v1 in a browser
- [ ] 2v2, reconnection and rematch
- [ ] Packages for Android TV, Samsung (Tizen) and LG (webOS)
- [ ] Card art, sound and animation

## How it will fit together

| Part | What it does |
|---|---|
| `src/engine` | The rules, with no UI or network. Takes a match and an action, returns the next match |
| Server | A Cloudflare Worker with one Durable Object per room. It deals and checks every move |
| TV | React page showing the table. Norigin Spatial Navigation for the menus |
| Phone | React page opened by scanning the TV's QR code. No app to install |

The server sends each screen only what it may see: `tableView` for the TV, `playerView` for a phone.

The rules we play, and the ones still open, are in [docs/rules.md](docs/rules.md).

## Run it

```bash
npm install
npm test
npm run typecheck
```
