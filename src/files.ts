/**
 * Bounded text reads over node:fs for the marker expansion. Unlike dsh-at-file
 * (which throws to refuse a bad mention), these helpers return a result so the
 * expansion can skip one attachment with a visible notice without failing the
 * whole message. Reads race the caller's signal, refuse directories,
 * oversized, and binary files.
 */
import { opendir, readFile, stat } from 'node:fs/promises'
import type { Dir } from 'node:fs'
import { isAbsolute, join, relative, sep } from 'node:path'

/** First bytes probed for NUL to classify a file as binary. */
const BINARY_PROBE_BYTES = 8192

/** Await `operation`, rejecting with the signal's reason the moment it aborts. */
function raceAbort<T>(operation: Promise<T>, signal: AbortSignal | undefined): Promise<T> {
  if (signal === undefined) return operation
  return new Promise<T>((resolve, reject) => {
    const onAbort = (): void => {
      operation.catch(() => {
        // Abandoned read: the abort reason already carried the outcome.
      })
      reject(asError(signal.reason))
    }
    if (signal.aborted) {
      onAbort()
      return
    }
    signal.addEventListener('abort', onAbort, { once: true })
    operation.then(
      (value) => {
        signal.removeEventListener('abort', onAbort)
        resolve(value)
      },
      (reason: unknown) => {
        signal.removeEventListener('abort', onAbort)
        reject(asError(reason))
      },
    )
  })
}

/** The thrown value as an Error. */
function asError(reason: unknown): Error {
  return reason instanceof Error ? reason : new Error(String(reason))
}

/** Message text of an unknown thrown value. */
function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

/** Forward-slash display path of `child` relative to `root`. */
function displayRelative(root: string, child: string): string {
  return relative(root, child).split(sep).join('/')
}

/** Close a departed caller's abandoned directory handle without awaiting a queued read. */
function closeOrSwallow(handle: Dir, signal: AbortSignal | undefined): Promise<void> {
  const closing = handle.close()
  if (signal?.aborted) {
    closing.catch(() => {})
    return Promise.resolve()
  }
  return closing
}

/** One bounded read outcome for a single file. */
export type FileReadResult = { ok: true; content: string; bytes: number } | { ok: false; reason: string }

/**
 * Read one text file under the complete-result bounds.
 * @param path - absolute path.
 * @param maxBytes - hard cap; larger files are refused, never truncated.
 * @param signal - caller lifetime.
 * @returns content, or a skip reason (missing / directory / oversized / binary).
 */
export async function readFileBounded(path: string, maxBytes: number, signal?: AbortSignal): Promise<FileReadResult> {
  if (!isAbsolute(path)) return { ok: false, reason: `not an absolute path` }
  const info = await raceAbort(stat(path), signal).catch((error: unknown) => {
    signal?.throwIfAborted()
    return undefined
  })
  if (info === undefined) return { ok: false, reason: 'does not exist or is unreadable' }
  if (info.isDirectory()) return { ok: false, reason: 'is a directory (use the folder picker)' }
  if (info.size > maxBytes) {
    return { ok: false, reason: `${info.size} bytes exceeds the ${maxBytes}-byte limit (host config maxFileBytes)` }
  }
  const buffer = await raceAbort(readFile(path), signal).catch((error: unknown) => {
    signal?.throwIfAborted()
    return undefined
  })
  if (buffer === undefined) return { ok: false, reason: 'unreadable' }
  if (buffer.subarray(0, BINARY_PROBE_BYTES).includes(0)) {
    return { ok: false, reason: 'binary file (set host config allowBinary to include it)' }
  }
  return { ok: true, content: buffer.toString('utf8'), bytes: buffer.byteLength }
}

/** One file inside a directory attachment. */
export interface TreeFile {
  readonly relative: string
  readonly content: string
}

/** One bounded directory read outcome. */
export type TreeReadResult = { ok: true; files: TreeFile[]; truncated: boolean; skipped: number } | { ok: false; reason: string }

/**
 * Read every file under one directory recursively, bounded per file and in
 * count; unreadable entries are skipped with an honest note instead of
 * failing the tree.
 * @param path - absolute directory path.
 * @param maxFiles - hard cap on read files.
 * @param maxBytes - per-file cap (larger files are skipped).
 * @param ignoreDirs - directory basenames the walk skips.
 * @param signal - caller lifetime.
 * @returns the read files and the truncation flag, or a skip reason.
 */
export async function readTreeBounded(
  path: string,
  maxFiles: number,
  maxBytes: number,
  ignoreDirs: readonly string[],
  signal?: AbortSignal,
): Promise<TreeReadResult> {
  if (!isAbsolute(path)) return { ok: false, reason: 'not an absolute path' }
  const info = await raceAbort(stat(path), signal).catch((error: unknown) => {
    signal?.throwIfAborted()
    return undefined
  })
  if (info === undefined) return { ok: false, reason: 'does not exist or is unreadable' }
  if (!info.isDirectory()) return { ok: false, reason: 'is not a directory' }

  const ignore = new Set(ignoreDirs)
  const files: TreeFile[] = []
  const queue: string[] = [path]
  let truncated = false
  let skipped = 0
  while (queue.length > 0) {
    signal?.throwIfAborted()
    const dir = queue.shift() as string
    let handle: Dir | undefined
    try {
      handle = await raceAbort(opendir(dir), signal)
    } catch {
      signal?.throwIfAborted()
      skipped += 1
      continue
    }
    try {
      for (;;) {
        const dirent = await raceAbort(handle.read(), signal)
        if (dirent === null) break
        if (files.length >= maxFiles) {
          truncated = true
          break
        }
        if (dirent.isSymbolicLink()) continue
        const child = join(dir, dirent.name)
        if (dirent.isDirectory()) {
          if (ignore.has(dirent.name)) continue
          queue.push(child)
          continue
        }
        if (!dirent.isFile()) continue
        signal?.throwIfAborted()
        const read = await readFileBounded(child, maxBytes, signal)
        if (read.ok) {
          files.push({ relative: displayRelative(path, child), content: read.content })
        } else {
          skipped += 1
        }
      }
    } finally {
      await closeOrSwallow(handle, signal)
    }
    if (truncated) break
  }
  files.sort((a, b) => (a.relative < b.relative ? -1 : 1))
  return { ok: true, files, truncated, skipped }
}
