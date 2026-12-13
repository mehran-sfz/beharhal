import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { cwd } from 'node:process'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, cwd(), '')

  const domain = env.DOMAIN_NAME || ''

  const hosts = domain ? [domain, `www.${domain}`] : []

  return {
    plugins: [react()],
    server: {
      host: true,
      strictPort: true,
      port: 5173,
      allowedHosts: hosts,
      watch: {
        usePolling: env.VITE_USE_POLLING === 'true',
      },
    }
  }
})