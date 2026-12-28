declare const __APP_VERSION__: string

export const Footer = () => (
  <footer className="footer">
    Diseño y desarrollo por{' '}
    <a href="https://braggio.dev" target="_blank" rel="noreferrer">
      Braggio
    </a>{' '}
    ❤️ <span>Versión {__APP_VERSION__}</span>
  </footer>
)
