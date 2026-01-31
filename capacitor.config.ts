import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.splittr.app',
  appName: 'Splittr',
  webDir: 'dist',
  server: {
    // Uncomment for live reload when serving the web app (e.g. npm run dev) from your machine
    // url: 'http://YOUR_LOCAL_IP:5173',
    // cleartext: true,
  },
}

export default config
