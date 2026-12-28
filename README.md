<h1 align="center">Truco TV</h1>

<p align="center">
  Truco for the living room: the table is on the TV and your cards are on your phone.<br />
  Argentinian and Uruguayan rules, for two or four players.<br />
  <a href="https://truco-tv.bruno-aggierni.workers.dev/tv"><strong>Open it on the TV</strong></a> or <a href="https://truco-tv.bruno-aggierni.workers.dev/solo"><strong>play against the machine</strong></a>
</p>

![A 2v2 on the TV, Uruguayan rules: a round table on the Rambla of Montevideo](docs/screenshots/tv-uruguayo.png)

![A 2v2 on the TV, Argentinian rules: a round table by the Obelisco and Caminito](docs/screenshots/tv-argentino.png)

<table>
  <tr>
    <td width="70%"><img src="docs/screenshots/solo.png" alt="Playing against the machine in a browser" /></td>
    <td><img src="docs/screenshots/phone.png" alt="Your cards on the phone" /></td>
  </tr>
</table>

## Where it stands

- [x] Rules engine for both versions
- [x] Rooms, phone page and TV page, playable 1v1 in a browser, with reconnection and rematch
- [x] One player against the machine, on the TV or in a browser
- [x] 2v2, with partners facing each other
- [ ] Hosted apps for Samsung (Tizen), LG (webOS) and Android TV: a small package whose `index.html` opens the deployed site, so updates need no reinstall
- [ ] Better card art, sound

## How it fits together

| Part | What it does |
|---|---|
| `src/engine` | The rules, with no UI or network. Takes a match and an action, returns the next match |
| `src/server` | A Cloudflare Worker with one Durable Object per room. It deals and checks every move |
| `src/tv` | React page showing the table. Norigin Spatial Navigation for the menus |
| `src/phone` | React page opened by scanning the TV's QR code. No app to install |
| `src/solo` | The browser version against the machine. It runs entirely in the page |
| `src/table` | The table and menus that the TV and the browser version share |
| `src/client` | What every page shares: cards, your hand, texts and the connection to the room |

The server sends each screen only what it may see: `tableView` for the TV, `playerView` for a phone.

The machine (`src/engine/bot.ts`) gets the same `playerView` as a person. It imagines hands you could hold and plays them out to estimate its chances, so it never sees your cards.

The rules we play, and the ones still open, are in [docs/rules.md](docs/rules.md).

## Play it

Open <https://truco-tv.bruno-aggierni.workers.dev/tv> on the big screen and scan the QR code with two or four phones. They can be on any Wi-Fi or on mobile data.

On your own? Choose "Contra la máquina" on the TV and play with one phone, or open <https://truco-tv.bruno-aggierni.workers.dev/solo> in any browser.

## Run it at home

```bash
npm install
npm run dev
```

Open <http://localhost:5173/tv> on the computer, connected to the TV if you like, and scan the QR code with two phones on the same Wi-Fi. The one-player version is at <http://localhost:5173/solo>. If a phone can't open the page, check that the computer's firewall lets Node accept connections.

To try it without phones, open the QR link in two different browsers. Two tabs of the same browser count as one player.

## Check it

```bash
npm test
npm run typecheck
npm run test:e2e    # plays with a TV and two phones in Chrome
npm run screenshots # updates the pictures above, with the game running
```

## Deploy

Raise the version first: it shows at the bottom of the menus, so you can tell which one is live.

```bash
npm version minor --no-git-tag-version
npx cf auth login   # once
npx cf deploy
BASE_URL=https://truco-tv.bruno-aggierni.workers.dev npm run test:e2e
```
