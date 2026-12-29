<h1 align="center">Truco TV 🇺🇾 🇦🇷</h1>

<p align="center">
  Truco para el living: la mesa está en la tele y tus cartas, en el celular.<br />
  Uruguayo y argentino, para dos o cuatro jugadores. Gratis y de código abierto.<br />
  <a href="https://truco-tv.bruno-aggierni.workers.dev/tv"><strong>Abrilo en la tele</strong></a> o <a href="https://truco-tv.bruno-aggierni.workers.dev/solo"><strong>jugá contra la máquina</strong></a>
</p>

![Un 2 contra 2 en la tele, con reglas uruguayas: una mesa redonda en la Rambla de Montevideo](docs/screenshots/tv-uruguayo.png)

![Un 2 contra 2 en la tele, con reglas argentinas: una mesa redonda con el Obelisco y Caminito](docs/screenshots/tv-argentino.png)

<table>
  <tr>
    <td width="70%"><img src="docs/screenshots/solo.png" alt="Una partida contra la máquina en el navegador" /></td>
    <td><img src="docs/screenshots/phone.png" alt="Tus cartas en el celular" /></td>
  </tr>
</table>

## Cómo se juega

1. Abrí **truco-tv.bruno-aggierni.workers.dev/tv** en el navegador de la tele, o en una computadora conectada por HDMI.
2. Escaneá con el celular el código que aparece. En los celulares no se instala nada.
3. Poné tu nombre y a jugar.

Los celulares pueden estar en cualquier Wi-Fi o usar datos móviles. ¿Estás solo? Elegí "Contra la máquina" en la tele, o [jugá desde cualquier navegador](https://truco-tv.bruno-aggierni.workers.dev/solo).

## Instalarlo en la tele

Truco TV no está en las tiendas, pero podés instalarlo vos. No hace falta saber programar: **[seguí la guía paso a paso](https://truco-tv.bruno-aggierni.workers.dev/instalar)**.

| Tele | Cómo se instala | Qué necesitás |
|---|---|---|
| Android TV y Google TV | Desde la misma tele, con el control | Unos minutos |
| Samsung (2020 o más nueva) | Desde un celular Android o una computadora, con Apps2Samsung | Una cuenta de Samsung gratis |
| LG (2020 o más nueva) | Desde un celular Android o una computadora, con webOS Dev Manager | Una cuenta de LG gratis |
| Titan OS y otras | No permiten instalar apps por fuera de su tienda | Una computadora por HDMI o un aparato con Google TV |

La app solo abre el juego, así que las versiones nuevas llegan sin reinstalar nada. La probamos en un emulador de Android TV, todavía no en una tele de verdad. Si la instalás en la tuya, [contanos cómo te fue](https://github.com/Braggiouy/truco-tv/issues).

## Qué tiene

- [x] Reglas uruguayas (con flor) y argentinas (sin flor)
- [x] 1 contra 1 y 2 contra 2, con los compañeros enfrentados
- [x] Un jugador contra la máquina, en la tele o en el navegador
- [x] Figuras de un mazo de verdad, música de la época y voces para cada canto
- [ ] El resto del mazo con el mismo estilo que las figuras

Las reglas que usamos, y las que faltan definir, están en [docs/rules.md](docs/rules.md) (en inglés).

## Para desarrolladores

### Correrlo en tu casa

```bash
npm install
npm run dev
```

Abrí <http://localhost:5173/tv> en la computadora y escaneá el código con dos celulares en el mismo Wi-Fi. La versión para un jugador está en <http://localhost:5173/solo>. Si un celular no puede abrir la página, fijate que el firewall de la computadora deje que Node acepte conexiones.

Para probarlo sin celulares, abrí el enlace del código en dos navegadores distintos. Dos pestañas del mismo navegador cuentan como un solo jugador.

### Cómo está armado

| Parte | Qué hace |
|---|---|
| `src/engine` | Las reglas, sin interfaz ni red. Recibe una partida y una acción, y devuelve la partida siguiente |
| `src/server` | Un Worker de Cloudflare con un Durable Object por mesa. Reparte y controla cada jugada |
| `src/tv` | La página de la mesa, en React. Usa Norigin Spatial Navigation para los menús |
| `src/phone` | La página que se abre al escanear el código de la tele |
| `src/solo` | La versión contra la máquina. Corre entera en la página |
| `src/install` | La guía para instalarlo en la tele |
| `src/table` | La mesa y los menús que comparten la tele y la versión para un jugador |
| `src/client` | Lo que comparten las páginas: cartas, tu mano, textos y la conexión con la mesa |
| `apps/hosted` | La app de Samsung y LG: una primera página que abre el sitio |
| `apps/android` | La app de Android TV: la misma primera página en un WebView |

El servidor le manda a cada pantalla solo lo que puede ver: `tableView` a la tele y `playerView` a cada celular.

La máquina (`src/engine/bot.ts`) recibe el mismo `playerView` que una persona. Imagina manos que podrías tener y las juega para estimar sus chances, así que nunca ve tus cartas.

### Pruebas

```bash
npm test
npm run typecheck
npm run test:e2e    # juega con una tele y dos celulares en Chrome
npm run screenshots # actualiza las imágenes de arriba, con el juego corriendo
npm run voices -- <archivo de voz> "¡Truco!"   # vuelve a grabar frases después de cambiar src/table/phrases.ts
npm run apps        # vuelve a armar las descargas de la guía después de cambiar apps/
```

### Instalar las apps desde la terminal

La tele tiene que estar en modo desarrollador. [CTV Bridge](https://github.com/Braggiouy/ctv-bridge) hace lo mismo desde una ventana.

```bash
# Samsung
tizen package -t wgt -s <perfil de certificado> -- apps/hosted
tizen install -n Truco.wgt -t <tele> -- apps/hosted
# LG
ares-package apps/hosted
ares-install -d <tele> dev.braggio.truco_1.0.0_all.ipk
# Android TV
adb install -r public/truco.apk
```

### Publicar

Subí primero la versión: aparece abajo en los menús, así sabés cuál está en vivo.

```bash
npm version minor --no-git-tag-version
npx cf auth login   # una sola vez
npx cf deploy
BASE_URL=https://truco-tv.bruno-aggierni.workers.dev npm run test:e2e
```

## Créditos

- **Figuras:** el mazo que Heraclio Fournier imprimió en 1878, dibujado por Ignacio Díaz Olano y Emilio Soubrier. Dominio público, [de Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Heraclio_Fournier%E2%80%99s_1878_card_deck).
- **Música:** grabaciones hechas en Buenos Aires, todas de dominio público, de Wikimedia Commons.
  - Mesa uruguaya: [Pericón nacional](https://commons.wikimedia.org/wiki/File:PDP-UY_-_Arturo_de_Nava,_baritone_solo_with_guitar_-_Peric%C3%B3n_nacional_-_Aire_Nacional_-_Victor-62206b-f93.flac) (1907) y [El cimarrón](https://commons.wikimedia.org/wiki/File:PDP-UY_-_Arturo_de_Nava,_baritone_solo_with_guitar_-_El_Cimarr%C3%B3n_-_Victor-62764b-r424.flac) (1910), de Arturo de Nava, y [La morocha](https://commons.wikimedia.org/wiki/File:Villoldo-Saborido-Membrives-La_Morocha_(1909).ogg) (1909), de Enrique Saborido y Ángel Villoldo, cantada por Lola Membrives.
  - Mesa argentina: [Don Juan](https://commons.wikimedia.org/wiki/File:Vicente_Greco%26OrqT%C3%ADpica-Don_Juan_(1910).ogg) (1910), de la Orquesta Típica Criolla de Vicente Greco, [La sonámbula](https://commons.wikimedia.org/wiki/File:Juan_Maglio_Pacho_-_La_son%C3%A1mbula.ogg) (1912), de Juan Maglio "Pacho", y [El entrerriano](https://commons.wikimedia.org/wiki/File:ElEnterriano-TanoGenaro(1913).ogg) (1913), del Quinteto Criollo Tano Genaro.
- **Voces:** hechas con [Piper](https://github.com/OHF-Voice/piper1-gpl) y su voz [daniela](https://huggingface.co/rhasspy/piper-voices/tree/main/es/es_AR/daniela/high), entrenada con [grabaciones de hablantes argentinos](https://www.openslr.org/61/) (CC BY-SA 4.0).

## Licencia

El código tiene [licencia MIT](LICENSE). El resto conserva sus propios términos, con las fuentes en los créditos:

- **Figuras y música:** dominio público.
- **Voces:** [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es), como las grabaciones con las que se entrenó la voz.
