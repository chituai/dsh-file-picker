/**
 * The hand-written host Typert manifest for the fsPicker Remote. Registered
 * through `ctx.typert.register` in the plugin body, it claims the wire
 * endpoints through the strict registry so the Host Gateway resolves and
 * invokes `fsPicker/pickFiles` and `fsPicker/pickDirectory` without
 * consulting the `@Remote` marker table (mirrors dsh-at-file).
 */
import type { TypertContribution } from '@deepseek-ai/dsh-typert-registry/types'
import { FS_PICKER_INVOCATIONS } from './contract.ts'

/** The fsPicker namespace's host manifest (strict codecs shared with the client). */
export const TYPERT_MANIFEST: TypertContribution = {
  package: 'dsh-file-picker',
  face: 'host',
  schemas: [],
  model: {
    services: [
      {
        key: 'fsPicker',
        exportName: 'FsPickerRuntime',
        description: 'Native OS file/folder picking for attaching arbitrary local paths.',
        tags: [],
        members: [
          {
            kind: 'method',
            name: 'pickFiles',
            signature: 'pickFiles(options: PickFilesOptions, signal: AbortSignal): Promise<string[]>',
          },
          {
            kind: 'method',
            name: 'pickDirectory',
            signature: 'pickDirectory(signal: AbortSignal): Promise<string | null>',
          },
        ],
        types: [],
      },
    ],
    events: [],
    objects: [],
  },
  invocations: FS_PICKER_INVOCATIONS,
}
