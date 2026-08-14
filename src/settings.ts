/**
 * The `fs-picker` settings namespace: the durable enable switch every
 * deployment can turn off from the Web settings page. Registered with the
 * settings provider at plugin load; the runtime reads the owner scope's live
 * value on every call, so a toggle takes effect without a restart.
 */
import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import { settingsNamespace, type SettingsScope } from '@deepseek-ai/dsh-settings'

/** The branded namespace name. */
export const FS_PICKER_NAMESPACE = settingsNamespace('fs-picker')

/** The durable settings shape of the namespace section. */
export interface FsPickerSettings {
  readonly enabled: boolean
}

/** Schemastery schema of the `fs-picker` namespace section. */
export const FsPickerSettingsSchema = z.object({
  enabled: z.boolean().default(true),
})

/**
 * Register the namespace with the settings provider and return its owner scope.
 * @param ctx - the plugin context carrying the settings provider.
 * @returns the owner scope backing the runtime's live enable check.
 */
export function registerFsPickerSettings(ctx: Context): SettingsScope<FsPickerSettings> {
  return ctx.settings.register(FS_PICKER_NAMESPACE, FsPickerSettingsSchema, { applies: 'live' })
}
