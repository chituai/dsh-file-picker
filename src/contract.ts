/**
 * The dsh-file-picker wire contract, shared verbatim by the host manifest
 * (`ctx.typert.register` in typert.ts) and the client contribution
 * (`ctx.remote.$mount` in client/remote.ts). Two Remote endpoints open a
 * native OS file/folder chooser on the host; the chosen absolute paths land
 * in the draft as `[[file:…]]` / `[[dir:…]]` markers, and file content
 * reaches the model through the Host's `agent/pre-step` boundary — never
 * through a wire read.
 */
import type { InvocationDescriptor, TypertSchema } from '@deepseek-ai/dsh-typert-protocol'

/** Options for one native file-pick invocation. */
export interface PickFilesOptions {
  /** Allow selecting more than one file in the OS dialog. */
  readonly multiple: boolean
}

/** The `fs-picker` settings namespace's durable shape (host and client share it). */
export interface FsPickerSettings {
  /** Whether the whole surface (buttons, dock, expansion) is enabled. */
  readonly enabled: boolean
}

/** Wire codec: a boolean flag (no zod dependency — plain boundary parsers). */
export const pickFilesOptionsSchema: TypertSchema<PickFilesOptions> = {
  parse(value: unknown): PickFilesOptions {
    if (typeof value !== 'object' || value === null) throw new Error('expected { multiple: boolean }')
    const multiple = (value as { multiple?: unknown }).multiple
    if (typeof multiple !== 'boolean') throw new Error('expected { multiple: boolean }')
    return { multiple }
  },
}

/** Wire codec: a list of absolute paths. */
export const stringListSchema: TypertSchema<string[]> = {
  parse(value: unknown): string[] {
    if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) {
      throw new Error('expected string[]')
    }
    return value as string[]
  },
}

/** Wire codec: one absolute path or null (user cancelled). */
export const nullableStringSchema: TypertSchema<string | null> = {
  parse(value: unknown): string | null {
    if (value === null || typeof value === 'string') return value as string | null
    throw new Error('expected string | null')
  },
}

/** The fsPicker Remote namespace's strict invocation descriptors. */
export const FS_PICKER_INVOCATIONS: readonly InvocationDescriptor[] = [
  {
    id: 'dsh-file-picker#fsPicker/pickFiles',
    service: 'fsPicker',
    namespace: 'fsPicker',
    method: 'pickFiles',
    invocation: { kind: 'direct' },
    parameters: [
      {
        name: 'options',
        wire: 'options',
        source: 'json',
        codec: { mode: 'strict', typeSymbol: 'dsh-file-picker#PickFilesOptions', schema: pickFilesOptionsSchema },
      },
    ],
    cancellation: { parameter: 'signal' },
    result: { mode: 'strict', typeSymbol: 'dsh-file-picker#string[]', schema: stringListSchema },
  },
  {
    id: 'dsh-file-picker#fsPicker/pickDirectory',
    service: 'fsPicker',
    namespace: 'fsPicker',
    method: 'pickDirectory',
    invocation: { kind: 'direct' },
    parameters: [],
    cancellation: { parameter: 'signal' },
    result: { mode: 'strict', typeSymbol: 'dsh-file-picker#string|null', schema: nullableStringSchema },
  },
]
