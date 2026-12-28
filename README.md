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
- [x] Hosted apps for Samsung, LG and Android TV (tried on an Android TV emulator, not on a real set yet)
- [x] Real card figures, music from the time, and voices for every call
- [ ] The rest of the deck in the same style as the figures

## How it fits together

| Part | What it does |
|---|---|
| `src/engine` | The rules, with no UI or network. Takes a match and an action, returns the next match |
| `src/server` | A Cloudflare Worker with one Durable Object per room. It deals and checks every move |
| `src/tv` | React page showing the table. Norigin Spatial Navigation for the menus |
| `src/phone` | React page opened by scanning the TV's QR code. No app to install |
| `src/solo` | The browser version against the machine. It runs entirely in the page |
| `src/table` | The table and menus that the TV and the browser version share |
| `apps/hosted` | The Samsung and LG app: a first page that opens the deployed site |
| `apps/android` | The Android TV app: the same first page in a WebView |
| `src/client` | What every page shares: cards, your hand, texts and the connection to the room |

The server sends each screen only what it may see: `tableView` for the TV, `playerView` for a phone.

The machine (`src/engine/bot.ts`) gets the same `playerView` as a person. It imagines hands you could hold and plays them out to estimate its chances, so it never sees your cards.

The rules we play, and the ones still open, are in [docs/rules.md](docs/rules.md).

## Play it

Open <https://truco-tv.bruno-aggierni.workers.dev/tv> on the big screen and scan the QR code with two or four phones. They can be on any Wi-Fi or on mobile data.

On your own? Choose "Contra la máquina" on the TV and play with one phone, or open <https://truco-tv.bruno-aggierni.workers.dev/solo> in any browser.

## Install it on a TV

The apps only open the deployed site, so a new version of the game needs no reinstall. They work on TVs from 2020 on.

| TV | What to install |
|---|---|
| Samsung (Tizen) | The `apps/hosted` folder, signed with your certificate |
| LG (webOS) | The `apps/hosted` folder |
| Android TV | `cd apps/android && ./gradlew assembleDebug`, then `app/build/outputs/apk/debug/app-debug.apk` |

The TV needs developer mode. [CTV Bridge](https://github.com/Braggiouy/ctv-bridge) installs all three. From the command line:

```bash
# Samsung
tizen package -t wgt -s <certificate profile> -- apps/hosted
tizen install -n Truco.wgt -t <tv> -- apps/hosted
# LG
ares-package apps/hosted
ares-install -d <tv> dev.braggio.truco_1.0.0_all.ipk
# Android TV
adb install -r apps/android/app/build/outputs/apk/debug/app-debug.apk
```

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
npm run voices -- <voice file> "¡Truco!"   # records phrases again after changing src/table/phrases.ts
```

## Deploy

Raise the version first: it shows at the bottom of the menus, so you can tell which one is live.

```bash
npm version minor --no-git-tag-version
npx cf auth login   # once
npx cf deploy
BASE_URL=https://truco-tv.bruno-aggierni.workers.dev npm run test:e2e
```

## Credits

- **Figures:** the deck Heraclio Fournier printed in 1878, drawn by Ignacio Díaz Olano and Emilio Soubrier. Public domain, [from Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Heraclio_Fournier%E2%80%99s_1878_card_deck).
- **Music:** recordings made in Buenos Aires, all in the public domain, from Wikimedia Commons.
  - Uruguayan table: [Pericón nacional](https://commons.wikimedia.org/wiki/File:PDP-UY_-_Arturo_de_Nava,_baritone_solo_with_guitar_-_Peric%C3%B3n_nacional_-_Aire_Nacional_-_Victor-62206b-f93.flac) (1907) and [El cimarrón](https://commons.wikimedia.org/wiki/File:PDP-UY_-_Arturo_de_Nava,_baritone_solo_with_guitar_-_El_Cimarr%C3%B3n_-_Victor-62764b-r424.flac) (1910) by Arturo de Nava, and [La morocha](https://commons.wikimedia.org/wiki/File:Villoldo-Saborido-Membrives-La_Morocha_(1909).ogg) (1909) by Enrique Saborido and Ángel Villoldo, sung by Lola Membrives.
  - Argentinian table: [Don Juan](https://commons.wikimedia.org/wiki/File:Vicente_Greco%26OrqT%C3%ADpica-Don_Juan_(1910).ogg) (1910) by Vicente Greco's Orquesta Típica Criolla, [La sonámbula](https://commons.wikimedia.org/wiki/File:Juan_Maglio_Pacho_-_La_son%C3%A1mbula.ogg) (1912) by Juan Maglio "Pacho", and [El entrerriano](https://commons.wikimedia.org/wiki/File:ElEnterriano-TanoGenaro(1913).ogg) (1913) by the Quinteto Criollo Tano Genaro.
- **Voices:** made with [Piper](https://github.com/OHF-Voice/piper1-gpl) and its [daniela](https://huggingface.co/rhasspy/piper-voices/tree/main/es/es_AR/daniela/high) voice, trained on [recordings of Argentinian speakers](https://www.openslr.org/61/) (CC BY-SA 4.0).

## License

The code is under the [MIT license](LICENSE). The rest keeps its own terms, with sources in the credits above:

- **Card figures and music:** public domain.
- **Voices:** [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), like the recordings the voice was trained on.
