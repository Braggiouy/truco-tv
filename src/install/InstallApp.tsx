import { Footer } from '../client/Footer'

const CTV_BRIDGE = 'https://github.com/Braggiouy/ctv-bridge#get-started'

/** LG and Samsung only take apps from a computer, so both start and end the same way. */
const DownloadFolder = () => (
  <li>
    En la computadora, bajá <a href="/truco-lg-samsung.zip">truco-lg-samsung.zip</a> y descomprimilo. Instalá también{' '}
    <a href={CTV_BRIDGE}>CTV Bridge</a> y las herramientas de tu tele que pide ahí. Es gratis.
  </li>
)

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
        <h2>LG</h2>
        <p>
          Lo más fácil es usar el navegador de la tele, como arriba. Para tenerlo como app necesitás una tele de 2020 o
          más nueva y una computadora en la misma red. Lleva un rato, pero no hay que saber programar.
        </p>
        <ol className="steps">
          <DownloadFolder />
          <li>
            Creá una cuenta gratis en <a href="https://webostv.developer.lge.com">LG Developer</a>.
          </li>
          <li>
            En la tele, instalá la app <strong>Developer Mode</strong>, entrá con esa cuenta y activá{' '}
            <strong>Dev Mode Status</strong>. La tele se reinicia.
          </li>
          <li>
            Volvé a abrir Developer Mode y activá <strong>Key Server</strong>.
          </li>
          <li>
            En CTV Bridge, agregá la tele con la clave que muestra Developer Mode, elegí la carpeta{' '}
            <strong>hosted</strong> y tocá <strong>Run</strong>.
          </li>
        </ol>
        <p>
          LG borra estas apps cuando se termina el tiempo que muestra Developer Mode. Para que no pase, tocá{' '}
          <strong>Extend</strong> antes.
        </p>
      </section>

      <section>
        <h2>Samsung</h2>
        <p>
          Acá también lo más fácil es el navegador. Para tenerlo como app necesitás una tele de 2020 o más nueva, una
          computadora en la misma red y una cuenta de Samsung.
        </p>
        <ol className="steps">
          <DownloadFolder />
          <li>
            En la tele, abrí <strong>Apps</strong>, entrá a la configuración y marcá <strong>12345</strong> con el
            control.
          </li>
          <li>
            Activá <strong>Developer mode</strong>, escribí la IP de tu computadora y reiniciá la tele.
          </li>
          <li>
            En CTV Bridge, agregá la tele y creá un certificado con <strong>New certificate</strong>.
          </li>
          <li>
            Elegí la carpeta <strong>hosted</strong> y tocá <strong>Run</strong>.
          </li>
        </ol>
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
