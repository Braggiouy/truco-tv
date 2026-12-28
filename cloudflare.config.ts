import { bindings, defineConfig, exports } from 'cf/config'

const name = 'truco-tv'

export default defineConfig({
  worker: {
    name,
    entrypoint: './src/server/worker.ts',
    compatibilityDate: '2026-12-17',
    exports: { Room: exports.durableObject({ storage: 'sqlite' }) },
    env: {
      ROOMS: bindings.durableObject({ worker: name, exportName: 'Room' }),
      NEW_ROOM_LIMIT: bindings.rateLimit({ namespace: '1001', simple: { limit: 10, period: 60 } }),
    },
  },
})
