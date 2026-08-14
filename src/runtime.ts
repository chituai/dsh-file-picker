/**
 * The dsh-file-picker host Remote service (`ctx.fsPicker`, wire namespace
 * `fsPicker`). Registered as a TypertRemoteService so the Host Gateway
 * exports its @Remote methods to the Web client; both methods open a native
 * OS chooser on the host's display and return absolute paths. File content
 * never crosses this wire — the Host's pre-step boundary reads it directly
 * when the draft carries `[[file:…]]` / `[[dir:…]]` markers.
 */
import type { Context } from '@deepseek-ai/cordis'
import { Remote, TypertRemoteService } from '@deepseek-ai/dsh-typert-protocol'
import type { PickFilesOptions } from './contract.ts'
import { pickNativeDirectory, pickNativeFiles } from './picker.ts'

/** The fsPicker wire service: native file/folder picking. */
export class FsPickerRuntime extends TypertRemoteService {
  /**
   * Register the service under the `fsPicker` key (the wire namespace).
   * @param ctx - owning cordis context.
   * @param isEnabled - live settings read; false refuses the endpoints.
   */
  constructor(ctx: Context, private readonly isEnabled: () => boolean) {
    super(ctx, 'fsPicker')
  }

  /** Open the native file chooser (one or many files) on the host display. */
  @Remote
  async pickFiles(options: PickFilesOptions, signal: AbortSignal): Promise<string[]> {
    if (!this.isEnabled()) {
      throw new Error('dsh-file-picker is disabled in Settings')
    }
    return pickNativeFiles(options, signal)
  }

  /** Open the native folder chooser on the host display. */
  @Remote
  async pickDirectory(signal: AbortSignal): Promise<string | null> {
    if (!this.isEnabled()) {
      throw new Error('dsh-file-picker is disabled in Settings')
    }
    return pickNativeDirectory(signal)
  }
}
