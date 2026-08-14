/**
 * The client-side Typert Remote contribution for the dsh-file-picker host
 * service: mounts the shared strict descriptors into `ctx.remote.fsPicker`.
 * The descriptors and codecs come from the shared contract module, so the
 * browser bundle and the host manifest stay on one wire definition.
 */
import type { RemoteResult, TypertRemoteContribution } from '@deepseek-ai/dsh-typert-protocol'
import { FS_PICKER_INVOCATIONS } from '../contract'

export type { PickFilesOptions } from '../contract'

/** The fsPicker Remote namespace's client contribution. */
export const FS_PICKER_REMOTE: TypertRemoteContribution = {
  package: 'dsh-file-picker',
  descriptors: FS_PICKER_INVOCATIONS,
}

declare module '@deepseek-ai/dsh-typert-protocol' {
  /** The `fsPicker` namespace face mounted under `ctx.remote.fsPicker`. */
  interface TypertRemoteNamespace$46696c65 {
    pickFiles: (options: { multiple: boolean }, signal?: AbortSignal) => Promise<RemoteResult<string[]>>
    pickDirectory: (signal?: AbortSignal) => Promise<RemoteResult<string | null>>
  }
  interface TypertRemoteMap {
    'fsPicker/pickFiles': (options: { multiple: boolean }, signal?: AbortSignal) => Promise<RemoteResult<string[]>>
    'fsPicker/pickDirectory': (signal?: AbortSignal) => Promise<RemoteResult<string | null>>
  }
  interface TypertRemoteNamespaceMap {
    fsPicker: TypertRemoteNamespace$46696c65
  }
}
