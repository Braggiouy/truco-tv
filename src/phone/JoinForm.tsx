import { Footer } from '../client/Footer'
import { CODE_LENGTH, NAME_MAX_LENGTH } from '../protocol'

interface Props {
  code: string
  name: string
  problem: string | null
  onJoin: (code: string, name: string) => void
}

/** For someone who came from a shared link instead of the TV's QR code. */
const HowToStart = () => (
  <ol className="steps">
    <li>
      Abrí <strong>{location.host}/tv</strong> en la tele o en una computadora.
    </li>
    <li>Escaneá con el celular el código que aparece.</li>
    <li>
      Poné tu nombre y a jugar. ¿Querés tenerlo como app? <a href="/instalar">Instalalo en la tele</a>
    </li>
  </ol>
)

export function JoinForm({ code, name, problem, onJoin }: Props) {
  return (
    <>
      <form
        className="join"
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          onJoin(String(data.get('code')).trim().toUpperCase(), String(data.get('name')).trim())
        }}
      >
        <h1>Truco</h1>
        {!code && <HowToStart />}
        {problem && <p role="alert">{problem}</p>}
        <label>
          Código de la mesa
          <input
            name="code"
            className="code"
            defaultValue={code}
            minLength={CODE_LENGTH}
            maxLength={CODE_LENGTH}
            autoCapitalize="characters"
            autoComplete="off"
            autoCorrect="off"
            required
          />
        </label>
        <label>
          Tu nombre
          <input name="name" defaultValue={name} maxLength={NAME_MAX_LENGTH} autoComplete="given-name" required />
        </label>
        <button className="action primary">Sentarme</button>
        <a className="solo-link" href="/solo">
          Jugar solo contra la máquina
        </a>
      </form>
      <Footer />
    </>
  )
}
