/**
 * dsh-file-picker client plugin: the browser half of the native attach
 * button. Mounts the fsPicker Remote namespace, registers the composer
 * button ('conversation.input.left') — one button, a small menu with files
 * and folder entries, each launching the proven native OS dialog — and
 * inserts each picked path as a highlighted draft chip (basename shown,
 * absolute path serialized at send time through the registered chip codec).
 * Also wires the attached-files dock above the composer (open/remove,
 * settings-gated), the settings section, and the locale dictionaries.
 * Content expansion is the Host's job at its pre-step boundary; this half
 * only picks and links.
 */
// Type-only: the ctx.remote merge and the forwarded Host-event face.
import type {} from '@deepseek-ai/dsh-api-remotes/client'
import type { ConnectionHandle } from '@deepseek-ai/dsh-api-remotes/client'
import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
// Type-only: the conversation SlotMap / standard-kit merges for the dock seat.
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
// Type-only: the ctx.locale Context merge.
import type {} from '@deepseek-ai/dsh-client-locale/client'
// Type-only: the ctx.settingsScope Context merge and the scope contract.
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
// Type-only: the input-trigger source contract.
import type {} from '@deepseek-ai/dsh-client-ui-input-trigger/client'
import type { SettingsScope } from '@deepseek-ai/dsh-client-runtime/client'
import type { FsPickerSettings } from '../contract'
import { FS_PICKER_REMOTE } from './remote'
import { createAttachSource, SOURCE_NAME } from './source'
import { PickerButton, type PickerButtonInjected } from './PickerButton'
import { AttachDock, type AttachDockInjected } from './AttachDock'
import { SettingsSection, type SettingsSectionInjected } from './SettingsSection'
import { NS, en, zh } from './locales'
import { adoptStyles } from './styles'

/** Required services: Remote face, slots, locale, settings scope, connection, input-trigger, sessions. */
export const inject = ['remote', 'slots', 'locale', 'settingsScope', 'connection', 'inputTriggers', 'sessions']

/** The mounted fsPicker namespace service's callable face. */
interface FsPickerNamespaceFace {
  pickFiles(options: { multiple: boolean }, signal?: AbortSignal): Promise<{ ok: true; value: string[] } | { ok: false; error: { code: string; message: string; details: object } }>
  pickDirectory(signal?: AbortSignal): Promise<{ ok: true; value: string | null } | { ok: false; error: { code: string; message: string; details: object } }>
}

/** The session-scoped input shell face the plugin drives (structural subset). */
interface SessionInputShellLike {
  snapshot: { draft: string; draftRev: number }
  insertReference(reference: { source: string; ref: unknown; label: string }, span: { draftRev: number; start: number; end: number }): void
  consumeToken(guard: { kind: 'span'; span: { draftRev: number; start: number; end: number } }): void
}

/** The conversation service face (structural subset). */
interface ConversationLike {
  input: {
    for(actx: unknown): SessionInputShellLike
  }
}

/** The input-trigger service face (structural subset). */
interface InputTriggersLike {
  registerSource(source: unknown): () => void
}

/** The basename of one absolute path (chip label). */
function basenameOf(path: string): string {
  const base = path.slice(path.lastIndexOf('/') + 1)
  return base === '' ? path : base
}

/**
 * Compose the attach surface.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  adoptStyles()
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-file-picker: dictionaries')

  // The mounted namespace handle resolves through the service store
  // (`ctx.reflect.get`), not through `ctx.remote.fsPicker` (see dsh-at-file).
  let fsPicker: FsPickerNamespaceFace | undefined
  ctx.effect(async () => {
    const dispose = await ctx.remote.$mount(FS_PICKER_REMOTE)
    fsPicker = (ctx.reflect as unknown as { get(name: string): unknown }).get('remote.fsPicker') as FsPickerNamespaceFace | undefined
    if (fsPicker === undefined) {
      throw new Error('dsh-file-picker: the fsPicker Remote namespace did not mount')
    }
    return () => {
      fsPicker = undefined
      void dispose()
    }
  }, 'dsh-file-picker: remote')

  const connection = ctx.get('connection') as ConnectionHandle
  const inputTriggers = ctx.get('inputTriggers') as unknown as InputTriggersLike
  const t = ctx.locale.bind(NS)
  const scope = ctx.settingsScope.bind<FsPickerSettings>({ namespace: 'fs-picker' })

  // Register the chip serializer source: chips are serialized back into
  // `[[file:…]]` / `[[dir:…]]` markers at send time (settings-gated).
  let sourceDispose: (() => void) | undefined
  const syncSource = (): void => {
    const enabled = scope.getSnapshot().value?.enabled ?? true
    if (enabled && sourceDispose === undefined) {
      sourceDispose = inputTriggers.registerSource(createAttachSource())
    } else if (!enabled && sourceDispose !== undefined) {
      sourceDispose()
      sourceDispose = undefined
    }
  }
  ctx.effect(() => {
    syncSource()
    const off = scope.subscribe(syncSource)
    return () => {
      off()
      sourceDispose?.()
    }
  }, 'dsh-file-picker: chip serializer source')

  const shellFor = (sessionId: string): SessionInputShellLike | undefined => {
    const actx = (ctx.get('sessions') as unknown as { scope(id: string): unknown }).scope(sessionId)
    if (actx === undefined) return undefined
    const conversation = (actx as { get(name: string): unknown }).get('conversation') as ConversationLike | undefined
    if (conversation === undefined) return undefined
    return conversation.input.for(actx)
  }

  // Insert one chip (basename label, absolute-path ref) at the draft end.
  const insertChip = (shell: SessionInputShellLike, kind: 'file' | 'dir', path: string): void => {
    const state = shell.snapshot
    shell.insertReference(
      {
        source: SOURCE_NAME,
        ref: { kind, path },
        label: kind === 'dir' ? `${basenameOf(path)}/` : basenameOf(path),
      },
      { draftRev: state.draftRev, start: state.draft.length, end: state.draft.length },
    )
  }

  // Menu entries: native dialog → insert chips.
  const attachFilesFor = (sessionId: string): (() => Promise<void>) => {
    return async (): Promise<void> => {
      if (fsPicker === undefined) throw new Error('dsh-file-picker: the fsPicker Remote is not mounted')
      const result = await fsPicker.pickFiles({ multiple: true })
      if (!result.ok) {
        console.error('[dsh-file-picker] pick failed:', result.error.code, result.error.message)
        return
      }
      const shell = shellFor(sessionId)
      if (shell === undefined) return
      for (const path of result.value) insertChip(shell, 'file', path)
    }
  }

  const attachDirectoryFor = (sessionId: string): (() => Promise<void>) => {
    return async (): Promise<void> => {
      if (fsPicker === undefined) throw new Error('dsh-file-picker: the fsPicker Remote is not mounted')
      const result = await fsPicker.pickDirectory()
      if (!result.ok) {
        console.error('[dsh-file-picker] pick failed:', result.error.code, result.error.message)
        return
      }
      if (result.value === null) return
      const shell = shellFor(sessionId)
      if (shell === undefined) return
      insertChip(shell, 'dir', result.value)
    }
  }

  // The wire face of host.openPath (typed structurally).
  interface OpenPathResponse {
    result: { ok: true } | { ok: false; error: { message: string } }
  }

  const openPath = (path: string): void => {
    void connection.api.host.openPath({ path }).then((response: OpenPathResponse) => {
      if (!response.result.ok) console.error('[dsh-file-picker] open failed:', response.result.error.message)
    }, (error: unknown) => {
      console.error('[dsh-file-picker] open failed:', error)
    })
  }

  ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
    name: 'conversation.input.left',
    id: 'file-picker',
    order: 10,
    locale: NS,
    inject: (sessionId: string): PickerButtonInjected => ({
      attachFiles: attachFilesFor(sessionId),
      attachDirectory: attachDirectoryFor(sessionId),
      hooks: { scope },
    }),
  }, PickerButton))

  ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
    name: 'conversation.input.dock',
    id: 'file-picker',
    order: 25,
    locale: NS,
    inject: (sessionId: string): AttachDockInjected => ({
      onOpen: openPath,
      removeChip: (offset: number) => {
        const shell = shellFor(sessionId)
        if (shell === undefined) return
        const state = shell.snapshot
        shell.consumeToken({ kind: 'span', span: { draftRev: state.draftRev, start: offset, end: offset + 1 } })
      },
      hooks: { scope },
    }),
  }, AttachDock))

  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: 'file-picker',
    order: 56,
    label: () => t('nav'),
    locale: NS,
    inject: (): SettingsSectionInjected => ({
      hooks: { scope },
      setEnabled: async (enabled: boolean) => { await scope.set('enabled', enabled) },
    }),
  }, SettingsSection))
}
