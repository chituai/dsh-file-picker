/** Shared resolved-config shape for the host side. */
export interface ResolvedConfig {
  /** Whether the whole surface (picker buttons, dock, expansion) is enabled. */
  enabled: boolean
  /** Hard cap on one file read; larger files are skipped with a notice. */
  maxFileBytes: number
  /** Hard cap on files read when a directory is attached. */
  maxDirFiles: number
  /** Directory basenames the directory walk skips entirely. */
  ignoreDirs: string[]
}
