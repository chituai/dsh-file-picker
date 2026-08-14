/** Plugin styles, injected once as a scoped style tag (mirrors dsh-at-file). */
const CSS = `
.dsh_filePicker_rail{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.dsh_filePicker_button{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 10px;border:1px solid var(--dsw-alias-border-l1, rgba(128,128,128,.35));border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary, inherit);font-size:13px;cursor:pointer;white-space:nowrap}
.dsh_filePicker_button:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover, rgba(128,128,128,.12))}
.dsh_filePicker_button:disabled{cursor:default;opacity:.45}
.dsh_filePicker_buttonIcon{width:15px;height:15px;flex:none}
.dsh_filePicker_backdrop{position:fixed;inset:0;z-index:999;background:transparent}
.dsh_filePicker_menu{position:fixed;z-index:1000;min-width:170px;padding:4px;border:1px solid var(--dsw-alias-border-l1, rgba(128,128,128,.35));border-radius:10px;background:var(--dsw-specific-menu, var(--dsw-specific-input-major, #ffffff));box-shadow:var(--dsw-shadow-lv2, 0 4px 16px rgba(0,0,0,.25));display:flex;flex-direction:column;gap:2px;transform:translateY(-100%)}
.dsh_filePicker_menuItem{display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;border:0;border-radius:8px;background:none;color:var(--dsw-alias-label-primary, inherit);font-size:13px;text-align:left;cursor:pointer}
.dsh_filePicker_menuItem:hover{background:var(--dsw-alias-interactive-bg-hover, rgba(128,128,128,.12))}
.dsh_filePicker_menuIcon{font-size:14px;line-height:1}
/* Chip sizing: the harness chip is a fixed cell designed for short command
   chips; long filenames need the chip to size to its label. These overrides
   drop the fixed cell anchor and let the label define the chip width. */
.uV2eYG_chip{display:inline-flex;align-items:center;background:#6187d838;border-radius:6px;position:relative;padding:1px 8px;font-size:.85em;line-height:1.6;vertical-align:baseline}
.uV2eYG_chip:before{content:none}
.uV2eYG_chipLabel{position:static;top:auto;left:auto;transform:none;width:auto;max-width:none;overflow:visible;white-space:nowrap;justify-content:flex-start;color:var(--dsw-alias-label-primary)}
.dsh_filePicker_row{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:3px 4px 3px 8px;border:1px solid var(--dsw-alias-border-l1, rgba(128,128,128,.35));border-radius:999px;background:var(--dsw-specific-tip, rgba(128,128,128,.08))}
.dsh_filePicker_path{display:inline-flex;align-items:center;gap:6px;min-width:0;border:0;background:none;color:var(--dsw-alias-label-primary, inherit);font-size:12px;cursor:pointer;padding:0}
.dsh_filePicker_pathText{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;direction:rtl;text-align:left;max-width:360px}
.dsh_filePicker_icon{width:14px;height:14px;flex:none}
.dsh_filePicker_remove{display:grid;place-items:center;width:22px;height:22px;border:0;border-radius:999px;background:none;color:var(--dsw-alias-label-tertiary, inherit);cursor:pointer;padding:0}
.dsh_filePicker_remove:hover{background:var(--dsw-alias-interactive-bg-hover, rgba(128,128,128,.12))}
.dsh_filePicker_remove svg{width:12px;height:12px}
.dsh_filePicker_section{margin:0 0 18px}
.dsh_filePicker_title{font-size:15px;font-weight:600;margin:0 0 8px}
.dsh_filePicker_card{display:flex;align-items:flex-start;gap:10px;padding:12px;border:1px solid var(--dsw-alias-border-l1, rgba(128,128,128,.35));border-radius:12px;cursor:pointer}
.dsh_filePicker_cardText{display:flex;flex-direction:column;gap:2px}
.dsh_filePicker_cardTitle{font-size:13px;font-weight:500}
.dsh_filePicker_cardDesc{font-size:12px;color:var(--dsw-alias-label-tertiary, rgba(128,128,128,.75))}
`

/** The style-tag id this plugin owns. */
const TAG_ID = 'dsh-file-picker/styles'

/** Inject the stylesheet once. */
export function adoptStyles(): void {
  if (typeof document === 'undefined') return
  if (document.querySelector(`style[data-plugin-css="${TAG_ID}"]`) !== null) return
  const tag = document.createElement('style')
  tag.dataset.pluginCss = TAG_ID
  tag.textContent = CSS
  document.head.appendChild(tag)
}
