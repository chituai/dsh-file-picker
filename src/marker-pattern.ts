/**
 * The attachment marker grammar, shared verbatim by the Host expansion
 * (mention.ts) and the client dock (AttachDock.tsx): `[[file:/abs/path]]` or
 * `[[dir:/abs/path]]`. Paths are absolute and may contain spaces; the marker
 * is `]]`-delimited, so no escaping is needed. Consumed via
 * `String.matchAll`, which clones the regex and never mutates `lastIndex`.
 */
export const MARKER_PATTERN = /\[\[(file|dir):([^\]]+)\]\]/g
