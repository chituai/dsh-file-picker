/**
 * The settings page section for the `fs-picker` namespace: one labeled enable
 * checkbox over the durable settings scope (mirrors dsh-at-file's section).
 * The same scope value also gates the buttons and the dock.
 */
import type { PropsLocale, PropsRuntime, InjectFace } from '@deepseek-ai/dsh-client-ui-slots'
import type { SettingsScope } from '@deepseek-ai/dsh-client-runtime/client'
import type { FsPickerSettings } from '../contract'
import { NS } from './locales'

/** Injected business face: the live scope (bound to `useScope`) and the write verb. */
export interface SettingsSectionInjected {
  hooks: { scope: SettingsScope<FsPickerSettings> }
  setEnabled: (enabled: boolean) => Promise<void>
}

/** Full section props: runtime share + injected face + the locale seat. */
export type SettingsSectionProps = PropsRuntime<'settings.section'> & InjectFace<SettingsSectionInjected> & PropsLocale<typeof NS>

/**
 * Render the section: one labeled enable checkbox.
 * @param props - runtime share, the bound scope hook, the write verb, and `t`.
 * @returns the section element tree.
 */
export function SettingsSection({ useScope, setEnabled, t }: SettingsSectionProps) {
  const enabled = useScope((snapshot) => snapshot.value?.enabled ?? true)
  return (
    <section className="dsh_filePicker_section" aria-labelledby="dsh-file-picker-settings-title">
      <h2 id="dsh-file-picker-settings-title" className="dsh_filePicker_title">{t('settings.title')}</h2>
      <label className="dsh_filePicker_card">
        <input
          type="checkbox"
          className="dsh_filePicker_checkbox"
          defaultChecked={enabled}
          onChange={(event) => { void setEnabled(event.target.checked) }}
        />
        <span className="dsh_filePicker_cardText">
          <span className="dsh_filePicker_cardTitle">{t('settings.enabled')}</span>
          <span className="dsh_filePicker_cardDesc">{t('settings.enabledDesc')}</span>
        </span>
      </label>
    </section>
  )
}
