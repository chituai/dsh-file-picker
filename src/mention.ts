/**
 * The Host-side marker expansion: recognizes `[[file:ABS]]` / `[[dir:ABS]]`
 * markers in the outgoing user message and, at the `agent/pre-step` boundary,
 * reads each referenced file (or directory, recursively) and injects its
 * content as a user-role message the model reads directly. Only
 * `source.kind === 'user'` text is scanned — external text cannot forge the
 * gesture. Markers carry absolute paths (unlike dsh-at-file, this plugin is
 * deliberately not confined to the session workspace; the operator chooses
 * every path through the native OS dialog and sees it in the draft).
 */
import type { UserMessage } from '@deepseek-ai/dsh-llm'
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import type { PreStepDecision } from '@deepseek-ai/dsh-agent'
import { readFileBounded, readTreeBounded } from './files.ts'
import { MARKER_PATTERN } from './marker-pattern.ts'
import type { ResolvedConfig } from './types.ts'

/** One recognized marker: its kind and the absolute path. */
export interface Marker {
  readonly kind: 'file' | 'dir'
  readonly absolute: string
  readonly start: number
  readonly end: number
}

/** The source tag the injected content carries. */
declare module '@deepseek-ai/dsh-llm' {
  interface MessageSourceMap {
    'fs-picker-attach': { kind: 'fs-picker-attach'; path: string }
  }
}

/** The user-message source kind this boundary scans (external text cannot forge it). */
const USER_SOURCE_KIND = 'user'

/**
 * Scan one text block for attachment markers, deduplicated in first-seen
 * order. Absolute paths may contain spaces; the marker is `]]`-delimited.
 * @param text - the message text block.
 * @returns unique markers with their spans.
 */
export function scanMarkers(text: string): readonly Marker[] {
  const seen = new Set<string>()
  const out: Marker[] = []
  for (const match of text.matchAll(MARKER_PATTERN)) {
    const kind = match[1] as 'file' | 'dir'
    const raw = match[2] as string
    const absolute = raw.endsWith('/') ? raw.slice(0, -1) : raw
    if (absolute === '' || seen.has(absolute)) continue
    seen.add(absolute)
    out.push({ kind, absolute, start: match.index, end: match.index + match[0].length })
  }
  return out
}

/** The model form of one attached file. */
function fileForm(path: string, content: string): string {
  const body = content.endsWith('\n') ? content : `${content}\n`
  return `<file path="${path}">\n${body}</file>`
}

/** The model form of one attached directory (one file block per subtree file). */
function dirForm(path: string, files: readonly { relative: string; content: string }[], truncated: boolean, skipped: number): string {
  const blocks = files.map((file) => {
    const body = file.content.endsWith('\n') ? file.content : `${file.content}\n`
    return `<file path="${path}/${file.relative}">\n${body}</file>`
  }).join('\n')
  const notes: string[] = []
  if (truncated) notes.push(`directory truncated: more files exist under "${path}"`)
  if (skipped > 0) notes.push(`${skipped} file(s) under "${path}" skipped (oversized / binary / unreadable)`)
  const tail = notes.length > 0 ? `\n<!-- ${notes.join('; ')} -->` : ''
  return `<directory path="${path}">\n${blocks}${tail}\n</directory>`
}

/** The model form of one skipped attachment. */
function skipForm(path: string, reason: string): string {
  return `<!-- dsh-file-picker: skipped ${path} — ${reason} -->`
}

/**
 * Expand every marker in the user messages into injected content messages,
 * in first-seen order. Skipped attachments still inject a visible notice.
 * @param messages - the assembled step messages.
 * @param config - bounds (per-file cap, dir cap, ignore dirs).
 * @param signal - caller lifetime.
 * @returns the injected user messages (empty when nothing matched).
 */
export async function expandMarkers(
  messages: readonly UserMessage[],
  config: ResolvedConfig,
  signal: AbortSignal,
): Promise<UserMessage[]> {
  const markers: Marker[] = []
  for (const message of messages) {
    if (message.source.kind !== USER_SOURCE_KIND) continue
    for (const block of message.content) {
      if (block.type !== 'text') continue
      markers.push(...scanMarkers(block.text))
    }
  }
  const injections: UserMessage[] = []
  for (const marker of markers) {
    signal.throwIfAborted()
    if (marker.kind === 'dir') {
      const tree = await readTreeBounded(marker.absolute, config.maxDirFiles, config.maxFileBytes, config.ignoreDirs, signal)
      const form = tree.ok
        ? dirForm(marker.absolute, tree.files, tree.truncated, tree.skipped)
        : skipForm(marker.absolute, tree.reason)
      injections.push(createUserMessage({
        content: [{ type: 'text', text: form }],
        source: { kind: 'fs-picker-attach', path: marker.absolute },
      }))
      continue
    }
    const read = await readFileBounded(marker.absolute, config.maxFileBytes, signal)
    const form = read.ok ? fileForm(marker.absolute, read.content) : skipForm(marker.absolute, read.reason)
    injections.push(createUserMessage({
      content: [{ type: 'text', text: form }],
      source: { kind: 'fs-picker-attach', path: marker.absolute },
    }))
  }
  return injections
}

/**
 * The `agent/pre-step` listener body: expand markers in the claimed user
 * messages and append the injections to the downstream decision.
 * @param agent - the addressed agent.
 * @param config - bounds.
 * @param isEnabled - live settings read.
 * @param messages - the claimed messages (the user's own words).
 * @param signal - caller lifetime.
 * @param next - the downstream waterfall.
 * @returns the decision with injections appended, or the downstream decision.
 */
export async function markerPreStep(
  agent: { session: { header: { cwd?: string } } },
  config: ResolvedConfig,
  isEnabled: () => boolean,
  messages: readonly UserMessage[],
  signal: AbortSignal,
  next: () => Promise<PreStepDecision>,
): Promise<PreStepDecision> {
  void agent
  const decision = await next()
  if (decision.kind === 'reject') return decision
  if (!isEnabled()) return decision
  const injections = await expandMarkers(messages, config, signal)
  if (injections.length === 0) return decision
  return { kind: 'enter', messages: [...decision.messages, ...injections] }
}
