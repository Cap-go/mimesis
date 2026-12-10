import type { CapacitorConfig } from '@capacitor/cli'
import pkg from './package.json' with { type: 'json' }

const config: CapacitorConfig = {
  appId: 'ee.forgr.mimesis',
  appName: 'Mimesis',
  webDir: 'dist',
  backgroundColor: '#e67f3c',
  plugins: {
    SplashScreen: {
      launchAutoHide: false,
      backgroundColor: '#e67f3c',
      androidScaleType: 'CENTER_CROP',
      // Capacitor 9 changed the Android default to 0; keep the previous 200 ms fade.
      launchFadeOutDuration: 200,
    },
    CapacitorUpdater: {
      version: pkg.version,
      // Updater 9 removed directUpdate; 'atInstall' applies an update right after a fresh install or store update.
      autoUpdate: 'atInstall',
      autoSplashscreen: true,
      defaultChannel: 'production',
    },
    SystemBars: {
      // Draw edge-to-edge and expose --safe-area-inset-* on every Android WebView version.
      insetsHandling: 'css',
      style: 'LIGHT',
    },
    Keyboard: {
      resizeOnFullScreen: true,
    },
  },
  ios: {
    contentInset: 'never',
    // Only page content scrolls; the web view itself never bounces like a website.
    scrollEnabled: false,
    // No Safari link preview when a link is long-pressed: native apps have none.
    allowsLinkPreview: false,
  },
}

export default config
