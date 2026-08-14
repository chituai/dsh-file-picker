/**
 * dsh-file-picker host plugin: mounts the `fsPicker` Typert Remote service
 * (native OS file/folder chooser for the browser's attach buttons), registers
 * its strict Typert manifest, registers the settings enable switch, and
 * expands `[[file:…]]` / `[[dir:…]]` markers at each agent's pre-step
 * boundary — the model reads the referenced file or directory content
 * without a wire read. The client half ships in the same package (`./client`);
 * the web server serves it under /plugins/dsh-file-picker/client.js.
 */
import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
// Type-only: brings the ctx.typert / ctx.settings / ctx.agents Context merges in.
import type {} from '@deepseek-ai/dsh-typert-registry'
import type {} from '@deepseek-ai/dsh-settings'
import type {} from '@deepseek-ai/dsh-agent'
import { FsPickerRuntime } from './runtime.ts'
import { TYPERT_MANIFEST } from './typert.ts'
import { registerFsPickerSettings } from './settings.ts'
import { markerPreStep } from './mention.ts'
import type { ResolvedConfig } from './types.ts'

/** Cordis plugin name (the Loader entry and client bundle id). */
export const name = 'dsh-file-picker'

/** Services required before load: the Typert registry, the settings provider, and the agent registry. */
export const inject = ['typert', 'settings', 'agents']

/** Host plugin configuration, validated at load by the Loader. */
export interface Config {
  /** Hard cap on one file read; larger files are skipped with a notice. */
  maxFileBytes: number
  /** Hard cap on files read when a directory is attached. */
  maxDirFiles: number
  /** Directory basenames the directory walk skips entirely. */
  ignoreDirs: string[]
}

/**
 * Configuration schema: deployment-varying bounds stay tunable from
 * cordis.yml.
 */
export const Config = z.object({
  maxFileBytes: z.natural().min(1).default(1024 * 1024),
  maxDirFiles: z.natural().min(1).default(5000),
  ignoreDirs: z.array(z.string()).default(['.git', 'node_modules']),
})

/**
 * Mount the fsPicker service and the pre-step marker expansion.
 * @param ctx - host cordis context.
 * @param config - validated plugin configuration (schema defaults applied).
 */
export function apply(ctx: Context, config?: Config): void {
  const resolved: ResolvedConfig = Config(config ?? {})
  // The durable enable switch: the runtime and the boundary read its live
  // value per call, so toggling it in the Web settings takes effect immediately.
  const settings = registerFsPickerSettings(ctx)
  const isEnabled = (): boolean => settings.get().enabled
  new FsPickerRuntime(ctx, isEnabled)
  // Strict endpoint registration: the gateway resolves fsPicker/* from this
  // manifest, independent of decorator marker state.
  ctx.effect(() => {
    const dispose = ctx.typert.register(TYPERT_MANIFEST)
    return () => { void dispose() }
  }, 'dsh-file-picker: typert manifest')

  // Expand [[file:…]] / [[dir:…]] markers for every agent, at its pre-step
  // boundary. The listener lives on the agent's scope (the event is
  // agent-scoped), so it registers per created agent and withdraws with it.
  /* v8 ignore start -- agent-scoped registration glue; the boundary behavior is markerPreStep and the event plumbing is harness-owned. */
  ctx.on('agent/created', ({ agent }) => {
    agent.ctx.effect(() => {
      const stop = agent.ctx.on('agent/pre-step', async ({ messages, signal }, next) => {
        return markerPreStep(agent, resolved, isEnabled, messages, signal, next)
      })
      return () => { stop() }
    }, 'dsh-file-picker: pre-step marker expansion')
  })
  /* v8 ignore stop */
}
