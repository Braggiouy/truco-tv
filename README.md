<h1 align="center">Truco TV</h1>

<p align="center">
  Truco for the living room: the table is on the TV and your cards are on your phone.<br />
  Argentinian and Uruguayan rules, for two or four players.<br />
  <a href="https://truco-tv.bruno-aggierni.workers.dev/tv"><strong>Open it</strong></a>
</p>

## Where it stands

- [x] Rules engine for both versions
- [x] Rooms, phone page and TV page, playable 1v1 in a browser, with reconnection and rematch
- [ ] 2v2
- [ ] Packages for Android TV, Samsung (Tizen) and LG (webOS)
- [ ] Card art, sound and animation

## How it fits together

| Part | What it does |
|---|---|
| `src/engine` | The rules, with no UI or network. Takes a match and an action, returns the next match |
| `src/server` | A Cloudflare Worker with one Durable Object per room. It deals and checks every move |
| `src/tv` | React page showing the table. Norigin Spatial Navigation for the menus |
| `src/phone` | React page opened by scanning the TV's QR code. No app to install |
| `src/client` | What both pages share: cards, texts and the connection to the room |

The server sends each screen only what it may see: `tableView` for the TV, `playerView` for a phone.

The rules we play, and the ones still open, are in [docs/rules.md](docs/rules.md).

## Play it

Open <https://truco-tv.bruno-aggierni.workers.dev/tv> on the big screen and scan the QR code with two phones. They can be on any Wi-Fi or on mobile data.

## Run it at home

```bash
npm install
npm run dev
```

Open <http://localhost:5173/tv> on the computer, connected to the TV if you like, and scan the QR code with two phones on the same Wi-Fi. If a phone can't open the page, check that the computer's firewall lets Node accept connections.

To try it without phones, open the QR link in two different browsers. Two tabs of the same browser count as one player.

## Check it

```bash
npm test
npm run typecheck
npm run test:e2e    # plays with a TV and two phones in Chrome
```

## Deploy

```bash
npx cf auth login   # once
npx cf deploy
BASE_URL=https://truco-tv.bruno-aggierni.workers.dev npm run test:e2e
```
