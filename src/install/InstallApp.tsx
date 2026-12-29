import { Footer } from '../client/Footer'

const LG_INSTALLER = 'https://github.com/webosbrew/dev-manager-desktop/releases/latest'
const SAMSUNG_INSTALLER = 'https://github.com/Apps2Samsung/Apps2Samsung/releases/latest'

export const InstallApp = () => (
  <>
    <main className="install">
      <h1>Truco en tu tele</h1>

      <section>
        <h2>Sin instalar nada</h2>
        <p>
          Abrí el navegador de la tele y entrá a <strong>{location.host}/tv</strong>. Si tu tele no tiene navegador,
          conectale una computadora por HDMI y abrí ahí la misma dirección.
        </p>
        <p>En los celulares no hay que instalar nada: escanean el código de la tele.</p>
      </section>

      <section>
        <h2>Android TV y Google TV</h2>
        <p>Se instala desde la misma tele, con el control. Necesita Android 8 o más nuevo.</p>
        <ol className="steps">
          <li>
            Instalá <strong>Downloader by AFTVnews</strong> desde Google Play.
          </li>
          <li>
            En Ajustes, buscá <strong>Fuentes desconocidas</strong> (suele estar en Aplicaciones o en Seguridad y
            restricciones) y dale permiso a Downloader.
          </li>
          <li>
            Abrí Downloader y escribí <strong>{location.host}/truco.apk</strong>
          </li>
          <li>Elegí Instalar. Truco queda entre tus aplicaciones.</li>
        </ol>
        <p>
          ¿Estás en una computadora? <a href="/truco.apk">Bajá truco.apk</a>
        </p>
      </section>

      <section>
        <h2>Samsung</h2>
        <p>
          Para tenerlo como app, en una tele de 2020 o más nueva, usá Apps2Samsung. Es un programa gratis, hecho por la
          comunidad, para un celular Android o una computadora. Tiene que estar en el mismo Wi-Fi que la tele.
        </p>
        <ol className="steps">
          <li>
            En ese celular o computadora, bajá <a href={SAMSUNG_INSTALLER}>Apps2Samsung</a> y{' '}
            <a href="/truco.wgt">truco.wgt</a>. En Android, el instalador es el archivo que termina en{' '}
            <strong>android.apk</strong>.
          </li>
          <li>
            En la tele, abrí <strong>Apps</strong> y marcá <strong>12345</strong> con el control. En las más nuevas,
            entrá primero a la configuración de Apps.
          </li>
          <li>
            Activá <strong>Developer Mode</strong>, escribí la dirección IP que te muestra Apps2Samsung y reiniciá la
            tele.
          </li>
          <li>
            En Apps2Samsung, elegí tu tele y el archivo <strong>truco.wgt</strong>, y tocá Install. La primera vez te
            pide entrar con tu cuenta de Samsung.
          </li>
        </ol>
      </section>

      <section>
        <h2>LG</h2>
        <p>
          Primero probá esto: abrí el juego en el navegador de la tele y buscá en su menú la opción de agregar un acceso
          directo a la pantalla de inicio. Si tu LG la tiene, ya está.
        </p>
        <p>
          Si no, en una tele de 2020 o más nueva podés instalarlo con webOS Dev Manager. También es gratis, de la
          comunidad, y anda en un celular Android o una computadora en el mismo Wi-Fi.
        </p>
        <ol className="steps">
          <li>
            En ese celular o computadora, bajá <a href={LG_INSTALLER}>webOS Dev Manager</a> y{' '}
            <a href="/truco.ipk">truco.ipk</a>. En Android, el instalador es el archivo que termina en{' '}
            <strong>.apk</strong>.
          </li>
          <li>
            Creá una cuenta gratis en <a href="https://webostv.developer.lge.com">LG Developer</a>.
          </li>
          <li>
            En la tele, instalá la app <strong>Developer Mode</strong>, entrá con esa cuenta y activá{' '}
            <strong>Dev Mode Status</strong>. Cuando se reinicie, volvé a abrirla y activá <strong>Key Server</strong>.
          </li>
          <li>
            En webOS Dev Manager, agregá la tele con la IP y la clave que muestra Developer Mode. Después andá a{' '}
            <strong>Installed</strong>, tocá <strong>Install</strong> y elegí <strong>truco.ipk</strong>.
          </li>
        </ol>
        <p>
          LG borra estas apps cuando se termina el tiempo que muestra Developer Mode. Para que no pase, abrila cada tanto
          y tocá <strong>Extend</strong>.
        </p>
      </section>

      <section>
        <h2>Titan OS y otras teles</h2>
        <p>
          Titan OS (Philips y otras marcas) solo acepta apps de su propia tienda, y Truco no está ahí. Usá una
          computadora por HDMI, o un aparato con Google TV y los pasos de Android TV.
        </p>
      </section>

      <section>
        <h2>Si algo no anda</h2>
        <p>
          ¿La app queda en “Preparando la mesa…”? Fijate que la tele tenga internet y la fecha y la hora bien puestas.
        </p>
        <p>
          ¿Otra cosa? <a href="https://github.com/Braggiouy/truco-tv/issues">Contanos qué pasó</a> y qué tele tenés.
        </p>
      </section>

      <p>
        <a href="/">Volver al juego</a>
      </p>
    </main>
    <Footer />
  </>
)
