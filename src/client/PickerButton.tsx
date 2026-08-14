/**
 * The composer attach button (the 'conversation.input.left' strip): ONE
 * button opens a small menu with two entries — files or a folder — each
 * launching the proven native OS dialog (AppleScript `choose file` /
 * `choose folder`). Picked paths are inserted into the draft as highlighted
 * chips showing only the basename; the absolute path is serialized at send
 * time. Cancel is a no-op.
 *
 * The menu is positioned with `position: fixed` from the button's
 * getBoundingClientRect: the composer sits at the bottom of the viewport
 * inside clipped scroll containers, so absolute positioning would get
 * covered — fixed positioning is immune to that.
 */
import { useState } from 'react'
import type { MouseEvent } from 'react'
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type { SettingsScope } from '@deepseek-ai/dsh-client-runtime/client'
import type { FsPickerSettings } from '../contract'
import { NS } from './locales'

/** Injected business face: the pick-and-insert verbs and the live settings scope. */
export interface PickerButtonInjected {
  attachFiles: () => Promise<void>
  attachDirectory: () => Promise<void>
  hooks: { scope: SettingsScope<FsPickerSettings> }
}

/** Full button props: InputZone owner share + standard kit + injected face + locale seat. */
export type PickerButtonProps = PropsRuntime<'conversation.input.left'> & InjectFace<PickerButtonInjected> & PropsLocale<typeof NS>

/** One menu position in viewport coordinates. */
interface MenuPos {
  readonly top: number
  readonly left: number
}

/**
 * Render the single attach button with its menu; hidden while the settings
 * switch is off.
 * @param props - runtime share, the injected actions, the bound scope hook, and `t`.
 */
export function PickerButton({ attachFiles, attachDirectory, useScope, t }: PickerButtonProps) {
  const enabled = useScope((snapshot) => snapshot.value?.enabled ?? true)
  const [menu, setMenu] = useState<MenuPos | null>(null)
  if (!enabled) return null

  const toggle = (event: MouseEvent<HTMLButtonElement>): void => {
    if (menu !== null) {
      setMenu(null)
      return
    }
    const rect = event.currentTarget.getBoundingClientRect()
    // Menu opens ABOVE the button: its bottom edge sits 4px above the button
    // top (translateY(-100%) in the CSS), so it stays fully visible — the
    // composer sits at the bottom of the viewport, where opening downward
    // would get clipped.
    setMenu({ top: rect.top - 4, left: rect.left })
  }

  const run = (action: () => Promise<void>): void => {
    setMenu(null)
    void action().catch((error: unknown) => {
      console.error('[dsh-file-picker] attach failed:', error)
    })
  }

  return (
    <div className="dsh_filePicker_rail" role="group" aria-label={t('button.desc')}>
      <button
        type="button"
        className="dsh_filePicker_button"
        title={t('button.desc')}
        aria-haspopup="menu"
        aria-expanded={menu !== null}
        onClick={toggle}
      >
        <svg className="dsh_filePicker_buttonIcon" viewBox="0 0 16 16" aria-hidden>
          <path d="M2.5 4.5A1.5 1.5 0 0 1 4 3h2.5l1.5 2H12A1.5 1.5 0 0 1 13.5 6.5v5A1.5 1.5 0 0 1 12 13H4a1.5 1.5 0 0 1-1.5-1.5v-7Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <path d="M2.5 8.5h11" stroke="currentColor" strokeWidth="1.2" />
        </svg>
        {t('button.label')}
      </button>
      {menu !== null && (
        <>
          <div className="dsh_filePicker_backdrop" onClick={() => { setMenu(null) }} />
          <div className="dsh_filePicker_menu" role="menu" style={{ top: menu.top, left: menu.left }}>
            <button type="button" role="menuitem" className="dsh_filePicker_menuItem" onClick={() => { run(attachFiles) }}>
              <span className="dsh_filePicker_menuIcon">📄</span>
              {t('menu.files')}
            </button>
            <button type="button" role="menuitem" className="dsh_filePicker_menuItem" onClick={() => { run(attachDirectory) }}>
              <span className="dsh_filePicker_menuIcon">📂</span>
              {t('menu.folder')}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
