/**
 * Cross-platform native file/folder choosers. Zero dependencies: the harness
 * already runs on the operator's desktop, so the picker is a direct
 * child_process call — macOS `osascript` (choose file / choose folder), Linux
 * `zenity` (with a `kdialog` fallback for folders), Windows unsupported for
 * files in v1 (the caller maps the error to a user-facing notice).
 */
import { execFile } from 'node:child_process'
import type { PickFilesOptions } from './contract.ts'

/** Abort-aware execFile: rejects with the signal's reason the moment it aborts. */
function run(command: string, args: readonly string[], signal?: AbortSignal): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    const child = execFile(command, args as string[], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (error === null) {
        resolve({ stdout: stdout as string, stderr: stderr as string })
        return
      }
      reject(Object.assign(error, { stderr: String(stderr ?? '') }))
    })
    if (signal !== undefined) {
      const onAbort = (): void => {
        child.kill()
        reject(asError(signal.reason))
      }
      if (signal.aborted) {
        onAbort()
        return
      }
      signal.addEventListener('abort', onAbort, { once: true })
      child.once('close', () => signal.removeEventListener('abort', onAbort))
    }
  })
}

/** The thrown value as an Error. */
function asError(reason: unknown): Error {
  return reason instanceof Error ? reason : new Error(String(reason))
}

/** The osascript cancel convention (exit 1 with a cancel marker). */
function isCancelled(error: unknown): boolean {
  if (typeof error !== 'object' || error === null || !('code' in error)) return false
  const code = (error as { code: unknown }).code
  if (code === 1) {
    const stderr = String((error as { stderr?: unknown }).stderr ?? '')
    if (/(?:User canceled|-128)/i.test(stderr)) return true
  }
  return code === -128
}

/** Trim one trailing newline pair (the pickers print POSIX paths, one per line). */
function outputLines(stdout: string): string[] {
  return stdout
    .split('\n')
    .map((line) => line.replace(/[\r\n]+$/, ''))
    .filter((line) => line !== '')
}

/** Strip a file:// URI prefix some zenity versions emit. */
function stripFileUri(path: string): string {
  return path.startsWith('file://') ? path.slice('file://'.length) : path
}

/** macOS: choose file(s); returns POSIX paths or [] on cancel. */
async function pickMacFiles(options: PickFilesOptions, signal?: AbortSignal): Promise<string[]> {
  const select = options.multiple
    ? 'set fs to choose file with multiple selections allowed'
    : 'set fs to choose file'
  const script = [
    select,
    'set out to ""',
    'repeat with f in fs',
    'set out to out & POSIX path of f & linefeed',
    'end repeat',
    'return out',
  ]
  try {
    const { stdout } = await run('osascript', ['-e', script.join('\n')], signal)
    return outputLines(stdout)
  } catch (error) {
    if (!signal?.aborted && isCancelled(error)) return []
    throw error
  }
}

/** macOS: choose one folder; returns the POSIX path or null on cancel. */
async function pickMacDirectory(signal?: AbortSignal): Promise<string | null> {
  try {
    const { stdout } = await run(
      'osascript',
      ['-e', 'set selectedFolder to choose folder with prompt "Select a folder to attach"', '-e', 'POSIX path of selectedFolder'],
      signal,
    )
    const path = stdout.replace(/[\r\n]+$/, '')
    return path === '' ? null : path
  } catch (error) {
    if (!signal?.aborted && isCancelled(error)) return null
    throw error
  }
}

/** Linux: zenity file selection (multiple → newline-separated paths). */
async function pickLinuxFiles(options: PickFilesOptions, signal?: AbortSignal): Promise<string[]> {
  const args = ['--file-selection', '--title=Select files to attach']
  if (options.multiple) args.push('--multiple')
  try {
    const { stdout } = await run('zenity', args, signal)
    return outputLines(stdout).map(stripFileUri)
  } catch (error) {
    if (!signal?.aborted && isCancelled(error)) return []
    const wrapped = error as { code?: unknown }
    if (wrapped.code === 'ENOENT') throw new Error('dsh-file-picker: no native file picker found (install zenity)')
    throw error
  }
}

/** Linux: zenity directory selection (kdialog fallback). */
async function pickLinuxDirectory(signal?: AbortSignal): Promise<string | null> {
  try {
    const { stdout } = await run('zenity', ['--file-selection', '--directory', '--title=Select a folder to attach'], signal)
    const path = stdout.replace(/[\r\n]+$/, '')
    return path === '' ? null : stripFileUri(path)
  } catch (error) {
    if (!signal?.aborted && isCancelled(error)) return null
    const wrapped = error as { code?: unknown }
    if (wrapped.code !== 'ENOENT') throw error
  }
  try {
    const { stdout } = await run('kdialog', ['--getexistingdirectory', '.', '--title', 'Select a folder to attach'], signal)
    const path = stdout.replace(/[\r\n]+$/, '')
    return path === '' ? null : path
  } catch (error) {
    if (!signal?.aborted && isCancelled(error)) return null
    throw error
  }
}

/** Open the platform file chooser (empty array = cancelled). */
export function pickNativeFiles(options: PickFilesOptions, signal?: AbortSignal): Promise<string[]> {
  if (process.platform === 'darwin') return pickMacFiles(options, signal)
  if (process.platform === 'linux') return pickLinuxFiles(options, signal)
  return Promise.reject(new Error(`dsh-file-picker: native file picking is unsupported on ${process.platform}`))
}

/** Open the platform folder chooser (null = cancelled). */
export function pickNativeDirectory(signal?: AbortSignal): Promise<string | null> {
  if (process.platform === 'darwin') return pickMacDirectory(signal)
  if (process.platform === 'linux') return pickLinuxDirectory(signal)
  return Promise.reject(new Error(`dsh-file-picker: native folder picking is unsupported on ${process.platform}`))
}
