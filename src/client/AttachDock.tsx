/**
 * Attached-files dock: one row per dsh-file-picker chip currently in the
 * draft, rendered above the composer (the 'conversation.input.dock' strip).
 * The row is the user's link before and after send: clicking the path opens
 * the file on the host, the × removes the chip (draft placeholder dropped).
 * Chips carry only the basename; the full absolute path lives in the chip's
 * ref and is shown as the row title. The settings scope's live enable value
 * gates the strip.
 */
import type { InjectFace, PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type { SettingsScope } from '@deepseek-ai/dsh-client-runtime/client'
import type { FsPickerSettings } from '../contract'
import { SOURCE_NAME } from './source'
import { NS } from './locales'

/** One occurrence-shaped chip the dock renders. */
export interface DockChip {
  readonly offset: number
  readonly kind: 'file' | 'dir'
  readonly path: string
  readonly label: string
}

/** Injected business face: open a path, remove a chip, and the live settings scope. */
export interface AttachDockInjected {
  onOpen: (path: string) => void
  removeChip: (offset: number) => void
  hooks: { scope: SettingsScope<FsPickerSettings> }
}

/** Full dock entry props: InputZone owner share + session standard kit + injected face + locale seat. */
export type AttachDockProps = PropsRuntime<'conversation.input.dock'> & InjectFace<AttachDockInjected> & PropsLocale<typeof NS>

/** The occurrence entries rendered by the composer chips (structural subset). */
interface OccurrenceLike {
  readonly source: string
  readonly ref: { kind: 'file' | 'dir'; path: string }
  readonly offset: number
  readonly label: string
}

/** Collect this plugin's chips from the draft's occurrence table, in order. */
export function dockChips(occurrences: readonly OccurrenceLike[] | undefined): readonly DockChip[] {
  if (occurrences === undefined || occurrences.length === 0) return []
  return occurrences
    .filter((o) => o.source === SOURCE_NAME && o.ref !== undefined && typeof o.ref?.path === 'string')
    .map((o) => ({ offset: o.offset, kind: o.ref.kind === 'dir' ? 'dir' : 'file', path: o.ref.path, label: o.label }))
}

/** File icon path for the chip (paperclip-like). */
function fileGlyph(): JSX.Element {
  return (
    <svg className="dsh_filePicker_icon" viewBox="0 0 16 16" aria-hidden>
      <path d="M3 2.5A1.5 1.5 0 0 1 4.5 1h3l3 3v9.5A1.5 1.5 0 0 1 9 15H4.5A1.5 1.5 0 0 1 3 13.5v-11Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M7.5 1v3h3" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

/** Folder icon path for the chip. */
function dirGlyph(): JSX.Element {
  return (
    <svg className="dsh_filePicker_icon" viewBox="0 0 16 16" aria-hidden>
      <path d="M2 5.5A1.5 1.5 0 0 1 3.5 4h2.6l1.5 1.8H12.5A1.5 1.5 0 0 1 14 7.3v4.2A1.5 1.5 0 0 1 12.5 13h-9A1.5 1.5 0 0 1 2 11.5v-6Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

/**
 * Render the attached-file rows; null while the draft has no chips or the
 * settings switch is off.
 * @param props - runtime (input currency + actions), inject, and locale shares.
 * @returns the dock strip, or null.
 */
export function AttachDock({ input, onOpen, removeChip, useScope, t }: AttachDockProps) {
  const enabled = useScope((snapshot) => snapshot.value?.enabled ?? true)
  if (!enabled) return null
  const chips = dockChips(input.occurrences)
  if (chips.length === 0) return null
  return (
    <div className="dsh_filePicker_rail" role="group" aria-label={t('dock.aria')} data-file-picker-dock>
      {chips.map((chip) => (
        <span key={chip.offset} className="dsh_filePicker_row" data-file-picker-row>
          <button
            type="button"
            className="dsh_filePicker_path"
            title={chip.path}
            onClick={() => { onOpen(chip.path) }}
          >
            {chip.kind === 'dir' ? dirGlyph() : fileGlyph()}
            <span className="dsh_filePicker_pathText">{chip.label}</span>
          </button>
          <button
            type="button"
            className="dsh_filePicker_remove"
            aria-label={t('dock.remove', { name: chip.label })}
            onClick={() => { removeChip(chip.offset) }}
          >
            <svg viewBox="0 0 16 16" aria-hidden>
              <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>
        </span>
      ))}
    </div>
  )
}
