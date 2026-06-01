import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const discordInviteCode = process.env.VITE_DISCORD_INVITE_CODE?.trim() || 'SN4zq7exVB'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/orders': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
      },
      '/api/chat': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
      },
      '/api/auth': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
      },
      '/api/discord-stats': {
        target: 'https://discord.com',
        changeOrigin: true,
        rewrite: () =>
          `/api/v10/invites/${discordInviteCode}?with_counts=true`,
      },
    },
  },
})
