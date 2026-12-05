import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { TextZoom } from '@capacitor/text-zoom'
import { platform } from './platform'

// The accessibility sizes reach about 310%; past 200% the game screens, which never scroll, can't
// fit a card and its buttons. 200% is the reflow target the layouts are checked against.
const MAX_SCALE = 2

// iOS web views ignore the Dynamic Type size people pick in Settings; Android web views already
// follow the system font scale, so only iOS needs it applied (applying it twice would double it).
async function followSystemTextSize(): Promise<void> {
  try {
    const { value } = await TextZoom.getPreferred()
    await TextZoom.set({ value: Math.min(value, MAX_SCALE) })
  }
  catch (error) {
    console.warn('text size', error)
  }
}

export async function initTextSize(): Promise<void> {
  // Live updates can reach native builds that predate the plugin: keep the default size there.
  if (platform !== 'ios' || !Capacitor.isPluginAvailable('TextZoom'))
    return
  await followSystemTextSize()
  void App.addListener('resume', () => void followSystemTextSize())
}
