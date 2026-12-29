import { networkInterfaces } from 'node:os'
import { cloudflare } from '@cloudflare/vite-plugin'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { version } from './package.json'

const PORT = 5173

/** Phones can't open the laptop's localhost, so the QR needs its address on the Wi-Fi. */
function lanOrigin() {
  const address = Object.values(networkInterfaces())
    .flatMap((addresses) => addresses ?? [])
    .find(({ family, internal, address }) => family === 'IPv4' && !internal && /^(192\.168|10|172)\./.test(address))
  return address ? `http://${address.address}:${PORT}` : null
}

/** The browser inside 2020 LG and Samsung TVs. */
const OLDEST_BROWSER = 'chrome68'

export default defineConfig(({ command }) => ({
  plugins: [react(), cloudflare()],
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __LAN_ORIGIN__: JSON.stringify(command === 'serve' ? lanOrigin() : null),
  },
  server: { host: true, port: PORT, strictPort: true },
  environments: {
    client: { build: { target: OLDEST_BROWSER, rollupOptions: { input: { phone: 'index.html', tv: 'tv.html', solo: 'solo.html', install: 'instalar.html' } } } },
  },
}))
