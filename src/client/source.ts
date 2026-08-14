/**
 * The chip serializer source. The composer's chips (draft `￼` placeholders)
 * are serialized at send time through the input-trigger pipeline's codec
 * registry: `inputTriggers.serializeReference(source, ref)` looks up the
 * source whose `name` equals the chip's `source` and calls its
 * `codec.serialize(ref)`. The chip shows only the basename; this codec
 * serializes the ABSOLUTE path back into the sent text as a
 * `[[file:…]]` / `[[dir:…]]` marker, which the Host expands at its pre-step
 * boundary. The trigger char `§` is never typed in practice — the button
 * inserts chips directly — so the roster entry is purely a serializer host.
 */
import type { InputTriggerSourceContract } from '@deepseek-ai/dsh-client-ui-input-trigger/client'

/** The chip source key (must equal the reference.source passed at insert time). */
export const SOURCE_NAME = 'dsh-file-picker'

/** One chip's stored ref: the absolute path and its kind. */
export interface AttachRef {
  readonly kind: 'file' | 'dir'
  readonly path: string
}

/** Serialize a chip back into the sent text (the absolute-path marker). */
export function serializeAttach(ref: AttachRef): string {
  return ref.kind === 'dir' ? `[[dir:${ref.path}]]` : `[[file:${ref.path}]]`
}

/** The minimal source the pipeline needs to serialize our chips. */
export function createAttachSource(): InputTriggerSourceContract {
  return {
    trigger: '§',
    name: SOURCE_NAME,
    // Never invoked in practice (the user never types §); present for the
    // roster contract so the picker menu stays well-formed if § is typed.
    candidates: async () => [],
    onPick: () => undefined,
    codec: {
      serialize: async (ref: AttachRef, _signal?: AbortSignal): Promise<string> => serializeAttach(ref),
    },
  }
}
