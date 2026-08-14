window.__ModuleLoader__.load({ id: 'dsh-file-picker', factory: (require) => { var module = { exports: {} }; var exports = module.exports;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.ts
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);

// src/contract.ts
var pickFilesOptionsSchema = {
  parse(value) {
    if (typeof value !== "object" || value === null) throw new Error("expected { multiple: boolean }");
    const multiple = value.multiple;
    if (typeof multiple !== "boolean") throw new Error("expected { multiple: boolean }");
    return { multiple };
  }
};
var stringListSchema = {
  parse(value) {
    if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
      throw new Error("expected string[]");
    }
    return value;
  }
};
var nullableStringSchema = {
  parse(value) {
    if (value === null || typeof value === "string") return value;
    throw new Error("expected string | null");
  }
};
var FS_PICKER_INVOCATIONS = [
  {
    id: "dsh-file-picker#fsPicker/pickFiles",
    service: "fsPicker",
    namespace: "fsPicker",
    method: "pickFiles",
    invocation: { kind: "direct" },
    parameters: [
      {
        name: "options",
        wire: "options",
        source: "json",
        codec: { mode: "strict", typeSymbol: "dsh-file-picker#PickFilesOptions", schema: pickFilesOptionsSchema }
      }
    ],
    cancellation: { parameter: "signal" },
    result: { mode: "strict", typeSymbol: "dsh-file-picker#string[]", schema: stringListSchema }
  },
  {
    id: "dsh-file-picker#fsPicker/pickDirectory",
    service: "fsPicker",
    namespace: "fsPicker",
    method: "pickDirectory",
    invocation: { kind: "direct" },
    parameters: [],
    cancellation: { parameter: "signal" },
    result: { mode: "strict", typeSymbol: "dsh-file-picker#string|null", schema: nullableStringSchema }
  }
];

// src/client/remote.ts
var FS_PICKER_REMOTE = {
  package: "dsh-file-picker",
  descriptors: FS_PICKER_INVOCATIONS
};

// src/client/source.ts
var SOURCE_NAME = "dsh-file-picker";
function serializeAttach(ref) {
  return ref.kind === "dir" ? `[[dir:${ref.path}]]` : `[[file:${ref.path}]]`;
}
function createAttachSource() {
  return {
    trigger: "\xA7",
    name: SOURCE_NAME,
    // Never invoked in practice (the user never types §); present for the
    // roster contract so the picker menu stays well-formed if § is typed.
    candidates: async () => [],
    onPick: () => void 0,
    codec: {
      serialize: async (ref, _signal) => serializeAttach(ref)
    }
  };
}

// src/client/PickerButton.tsx
var import_react = require("react");
var import_jsx_runtime = require("react/jsx-runtime");
function PickerButton({ attachFiles, attachDirectory, useScope, t }) {
  const enabled = useScope((snapshot) => snapshot.value?.enabled ?? true);
  const [menu, setMenu] = (0, import_react.useState)(null);
  if (!enabled) return null;
  const toggle = (event) => {
    if (menu !== null) {
      setMenu(null);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    setMenu({ top: rect.top - 4, left: rect.left });
  };
  const run = (action) => {
    setMenu(null);
    void action().catch((error) => {
      console.error("[dsh-file-picker] attach failed:", error);
    });
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh_filePicker_rail", role: "group", "aria-label": t("button.desc"), children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "button",
      {
        type: "button",
        className: "dsh_filePicker_button",
        title: t("button.desc"),
        "aria-haspopup": "menu",
        "aria-expanded": menu !== null,
        onClick: toggle,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { className: "dsh_filePicker_buttonIcon", viewBox: "0 0 16 16", "aria-hidden": true, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M2.5 4.5A1.5 1.5 0 0 1 4 3h2.5l1.5 2H12A1.5 1.5 0 0 1 13.5 6.5v5A1.5 1.5 0 0 1 12 13H4a1.5 1.5 0 0 1-1.5-1.5v-7Z", fill: "none", stroke: "currentColor", strokeWidth: "1.2" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M2.5 8.5h11", stroke: "currentColor", strokeWidth: "1.2" })
          ] }),
          t("button.label")
        ]
      }
    ),
    menu !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh_filePicker_backdrop", onClick: () => {
        setMenu(null);
      } }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh_filePicker_menu", role: "menu", style: { top: menu.top, left: menu.left }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "button", role: "menuitem", className: "dsh_filePicker_menuItem", onClick: () => {
          run(attachFiles);
        }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh_filePicker_menuIcon", children: "\u{1F4C4}" }),
          t("menu.files")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "button", role: "menuitem", className: "dsh_filePicker_menuItem", onClick: () => {
          run(attachDirectory);
        }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh_filePicker_menuIcon", children: "\u{1F4C2}" }),
          t("menu.folder")
        ] })
      ] })
    ] })
  ] });
}

// src/client/AttachDock.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
function dockChips(occurrences) {
  if (occurrences === void 0 || occurrences.length === 0) return [];
  return occurrences.filter((o) => o.source === SOURCE_NAME && o.ref !== void 0 && typeof o.ref?.path === "string").map((o) => ({ offset: o.offset, kind: o.ref.kind === "dir" ? "dir" : "file", path: o.ref.path, label: o.label }));
}
function fileGlyph() {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { className: "dsh_filePicker_icon", viewBox: "0 0 16 16", "aria-hidden": true, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M3 2.5A1.5 1.5 0 0 1 4.5 1h3l3 3v9.5A1.5 1.5 0 0 1 9 15H4.5A1.5 1.5 0 0 1 3 13.5v-11Z", fill: "none", stroke: "currentColor", strokeWidth: "1.2" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M7.5 1v3h3", fill: "none", stroke: "currentColor", strokeWidth: "1.2" })
  ] });
}
function dirGlyph() {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { className: "dsh_filePicker_icon", viewBox: "0 0 16 16", "aria-hidden": true, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M2 5.5A1.5 1.5 0 0 1 3.5 4h2.6l1.5 1.8H12.5A1.5 1.5 0 0 1 14 7.3v4.2A1.5 1.5 0 0 1 12.5 13h-9A1.5 1.5 0 0 1 2 11.5v-6Z", fill: "none", stroke: "currentColor", strokeWidth: "1.2" }) });
}
function AttachDock({ input, onOpen, removeChip, useScope, t }) {
  const enabled = useScope((snapshot) => snapshot.value?.enabled ?? true);
  if (!enabled) return null;
  const chips = dockChips(input.occurrences);
  if (chips.length === 0) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "dsh_filePicker_rail", role: "group", "aria-label": t("dock.aria"), "data-file-picker-dock": true, children: chips.map((chip) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "dsh_filePicker_row", "data-file-picker-row": true, children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
      "button",
      {
        type: "button",
        className: "dsh_filePicker_path",
        title: chip.path,
        onClick: () => {
          onOpen(chip.path);
        },
        children: [
          chip.kind === "dir" ? dirGlyph() : fileGlyph(),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "dsh_filePicker_pathText", children: chip.label })
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "button",
      {
        type: "button",
        className: "dsh_filePicker_remove",
        "aria-label": t("dock.remove", { name: chip.label }),
        onClick: () => {
          removeChip(chip.offset);
        },
        children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { viewBox: "0 0 16 16", "aria-hidden": true, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M4 4l8 8M12 4l-8 8", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round" }) })
      }
    )
  ] }, chip.offset)) });
}

// src/client/SettingsSection.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
function SettingsSection({ useScope, setEnabled, t }) {
  const enabled = useScope((snapshot) => snapshot.value?.enabled ?? true);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("section", { className: "dsh_filePicker_section", "aria-labelledby": "dsh-file-picker-settings-title", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h2", { id: "dsh-file-picker-settings-title", className: "dsh_filePicker_title", children: t("settings.title") }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "dsh_filePicker_card", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
        "input",
        {
          type: "checkbox",
          className: "dsh_filePicker_checkbox",
          defaultChecked: enabled,
          onChange: (event) => {
            void setEnabled(event.target.checked);
          }
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "dsh_filePicker_cardText", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh_filePicker_cardTitle", children: t("settings.enabled") }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "dsh_filePicker_cardDesc", children: t("settings.enabledDesc") })
      ] })
    ] })
  ] });
}

// src/client/locales.ts
var NS = "dsh-file-picker";
var zh = {
  "nav": "\u5168\u5C40\u6587\u4EF6\u9644\u52A0",
  "button.label": "\u9644\u52A0",
  "button.desc": "\u9644\u52A0\u672C\u5730\u6587\u4EF6\u6216\u6587\u4EF6\u5939\uFF08\u53EF\u6D4F\u89C8\u6574\u4E2A\u78C1\u76D8\uFF09",
  "menu.files": "\u9009\u62E9\u6587\u4EF6\u2026",
  "menu.folder": "\u9009\u62E9\u6587\u4EF6\u5939\u2026",
  "dock.aria": "\u5DF2\u9644\u52A0\u7684\u672C\u5730\u6587\u4EF6",
  "dock.remove": "\u79FB\u9664 {name}",
  "settings.title": "\u5168\u5C40\u6587\u4EF6\u9644\u52A0",
  "settings.subtitle": "\u901A\u8FC7\u7CFB\u7EDF\u539F\u751F\u5BF9\u8BDD\u6846\u9644\u52A0\u672C\u5730\u4EFB\u610F\u6587\u4EF6\u6216\u6587\u4EF6\u5939\uFF0C\u4E0D\u53D7\u5DE5\u4F5C\u533A\u9650\u5236\u3002",
  "settings.enabled": "\u542F\u7528\u5168\u5C40\u6587\u4EF6\u9644\u52A0",
  "settings.enabledDesc": "\u5173\u95ED\u540E\u9690\u85CF\u9644\u52A0\u6309\u94AE\u4E0E\u9644\u4EF6\u6761\uFF0C\u6A21\u578B\u4E0D\u518D\u6536\u5230\u9644\u52A0\u6587\u4EF6\u5185\u5BB9\u3002"
};
var en = {
  "nav": "Attach local files",
  "button.label": "Attach",
  "button.desc": "Attach local files or folders (browse anywhere on disk)",
  "menu.files": "Select files\u2026",
  "menu.folder": "Select folder\u2026",
  "dock.aria": "Attached local files",
  "dock.remove": "Remove {name}",
  "settings.title": "Attach local files",
  "settings.subtitle": "Attach any local file or folder through the native OS dialog, independent of the workspace.",
  "settings.enabled": "Enable attaching local files",
  "settings.enabledDesc": "Turning this off hides the attach button and the attachment strip; the model no longer receives attached file content."
};

// src/client/styles.ts
var CSS = `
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
`;
var TAG_ID = "dsh-file-picker/styles";
function adoptStyles() {
  if (typeof document === "undefined") return;
  if (document.querySelector(`style[data-plugin-css="${TAG_ID}"]`) !== null) return;
  const tag = document.createElement("style");
  tag.dataset.pluginCss = TAG_ID;
  tag.textContent = CSS;
  document.head.appendChild(tag);
}

// src/client/index.ts
var inject = ["remote", "slots", "locale", "settingsScope", "connection", "inputTriggers", "sessions"];
function basenameOf(path) {
  const base = path.slice(path.lastIndexOf("/") + 1);
  return base === "" ? path : base;
}
function apply(ctx) {
  adoptStyles();
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), "dsh-file-picker: dictionaries");
  let fsPicker;
  ctx.effect(async () => {
    const dispose = await ctx.remote.$mount(FS_PICKER_REMOTE);
    fsPicker = ctx.reflect.get("remote.fsPicker");
    if (fsPicker === void 0) {
      throw new Error("dsh-file-picker: the fsPicker Remote namespace did not mount");
    }
    return () => {
      fsPicker = void 0;
      void dispose();
    };
  }, "dsh-file-picker: remote");
  const connection = ctx.get("connection");
  const inputTriggers = ctx.get("inputTriggers");
  const t = ctx.locale.bind(NS);
  const scope = ctx.settingsScope.bind({ namespace: "fs-picker" });
  let sourceDispose;
  const syncSource = () => {
    const enabled = scope.getSnapshot().value?.enabled ?? true;
    if (enabled && sourceDispose === void 0) {
      sourceDispose = inputTriggers.registerSource(createAttachSource());
    } else if (!enabled && sourceDispose !== void 0) {
      sourceDispose();
      sourceDispose = void 0;
    }
  };
  ctx.effect(() => {
    syncSource();
    const off = scope.subscribe(syncSource);
    return () => {
      off();
      sourceDispose?.();
    };
  }, "dsh-file-picker: chip serializer source");
  const shellFor = (sessionId) => {
    const actx = ctx.get("sessions").scope(sessionId);
    if (actx === void 0) return void 0;
    const conversation = actx.get("conversation");
    if (conversation === void 0) return void 0;
    return conversation.input.for(actx);
  };
  const insertChip = (shell, kind, path) => {
    const state = shell.snapshot;
    shell.insertReference(
      {
        source: SOURCE_NAME,
        ref: { kind, path },
        label: kind === "dir" ? `${basenameOf(path)}/` : basenameOf(path)
      },
      { draftRev: state.draftRev, start: state.draft.length, end: state.draft.length }
    );
  };
  const attachFilesFor = (sessionId) => {
    return async () => {
      if (fsPicker === void 0) throw new Error("dsh-file-picker: the fsPicker Remote is not mounted");
      const result = await fsPicker.pickFiles({ multiple: true });
      if (!result.ok) {
        console.error("[dsh-file-picker] pick failed:", result.error.code, result.error.message);
        return;
      }
      const shell = shellFor(sessionId);
      if (shell === void 0) return;
      for (const path of result.value) insertChip(shell, "file", path);
    };
  };
  const attachDirectoryFor = (sessionId) => {
    return async () => {
      if (fsPicker === void 0) throw new Error("dsh-file-picker: the fsPicker Remote is not mounted");
      const result = await fsPicker.pickDirectory();
      if (!result.ok) {
        console.error("[dsh-file-picker] pick failed:", result.error.code, result.error.message);
        return;
      }
      if (result.value === null) return;
      const shell = shellFor(sessionId);
      if (shell === void 0) return;
      insertChip(shell, "dir", result.value);
    };
  };
  const openPath = (path) => {
    void connection.api.host.openPath({ path }).then((response) => {
      if (!response.result.ok) console.error("[dsh-file-picker] open failed:", response.result.error.message);
    }, (error) => {
      console.error("[dsh-file-picker] open failed:", error);
    });
  };
  ctx.slots.inject("conversation.input.left", () => ctx.slots.register({
    name: "conversation.input.left",
    id: "file-picker",
    order: 10,
    locale: NS,
    inject: (sessionId) => ({
      attachFiles: attachFilesFor(sessionId),
      attachDirectory: attachDirectoryFor(sessionId),
      hooks: { scope }
    })
  }, PickerButton));
  ctx.slots.inject("conversation.input.dock", () => ctx.slots.register({
    name: "conversation.input.dock",
    id: "file-picker",
    order: 25,
    locale: NS,
    inject: (sessionId) => ({
      onOpen: openPath,
      removeChip: (offset) => {
        const shell = shellFor(sessionId);
        if (shell === void 0) return;
        const state = shell.snapshot;
        shell.consumeToken({ kind: "span", span: { draftRev: state.draftRev, start: offset, end: offset + 1 } });
      },
      hooks: { scope }
    })
  }, AttachDock));
  ctx.slots.inject("settings.section", () => ctx.slots.register({
    name: "settings.section",
    id: "file-picker",
    order: 56,
    label: () => t("nav"),
    locale: NS,
    inject: () => ({
      hooks: { scope },
      setEnabled: async (enabled) => {
        await scope.set("enabled", enabled);
      }
    })
  }, SettingsSection));
}
return module.exports; } });
//# sourceMappingURL=client.js.map
