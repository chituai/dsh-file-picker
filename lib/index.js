var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __knownSymbol = (name2, symbol) => (symbol = Symbol[name2]) ? symbol : Symbol.for("Symbol." + name2);
var __typeError = (msg) => {
  throw TypeError(msg);
};
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __decoratorStart = (base) => [, , , __create(base?.[__knownSymbol("metadata")] ?? null)];
var __decoratorStrings = ["class", "method", "getter", "setter", "accessor", "field", "value", "get", "set"];
var __expectFn = (fn) => fn !== void 0 && typeof fn !== "function" ? __typeError("Function expected") : fn;
var __decoratorContext = (kind, name2, done, metadata, fns) => ({ kind: __decoratorStrings[kind], name: name2, metadata, addInitializer: (fn) => done._ ? __typeError("Already initialized") : fns.push(__expectFn(fn || null)) });
var __decoratorMetadata = (array, target) => __defNormalProp(target, __knownSymbol("metadata"), array[3]);
var __runInitializers = (array, flags, self, value) => {
  for (var i = 0, fns = array[flags >> 1], n = fns && fns.length; i < n; i++) flags & 1 ? fns[i].call(self) : value = fns[i].call(self, value);
  return value;
};
var __decorateElement = (array, flags, name2, decorators, target, extra) => {
  var fn, it, done, ctx, access, k = flags & 7, s = !!(flags & 8), p = !!(flags & 16);
  var j = k > 3 ? array.length + 1 : k ? s ? 1 : 2 : 0, key = __decoratorStrings[k + 5];
  var initializers = k > 3 && (array[j - 1] = []), extraInitializers = array[j] || (array[j] = []);
  var desc = k && (!p && !s && (target = target.prototype), k < 5 && (k > 3 || !p) && __getOwnPropDesc(k < 4 ? target : { get [name2]() {
    return __privateGet(this, extra);
  }, set [name2](x) {
    return __privateSet(this, extra, x);
  } }, name2));
  k ? p && k < 4 && __name(extra, (k > 2 ? "set " : k > 1 ? "get " : "") + name2) : __name(target, name2);
  for (var i = decorators.length - 1; i >= 0; i--) {
    ctx = __decoratorContext(k, name2, done = {}, array[3], extraInitializers);
    if (k) {
      ctx.static = s, ctx.private = p, access = ctx.access = { has: p ? (x) => __privateIn(target, x) : (x) => name2 in x };
      if (k ^ 3) access.get = p ? (x) => (k ^ 1 ? __privateGet : __privateMethod)(x, target, k ^ 4 ? extra : desc.get) : (x) => x[name2];
      if (k > 2) access.set = p ? (x, y) => __privateSet(x, target, y, k ^ 4 ? extra : desc.set) : (x, y) => x[name2] = y;
    }
    it = (0, decorators[i])(k ? k < 4 ? p ? extra : desc[key] : k > 4 ? void 0 : { get: desc.get, set: desc.set } : target, ctx), done._ = 1;
    if (k ^ 4 || it === void 0) __expectFn(it) && (k > 4 ? initializers.unshift(it) : k ? p ? extra = it : desc[key] = it : target = it);
    else if (typeof it !== "object" || it === null) __typeError("Object expected");
    else __expectFn(fn = it.get) && (desc.get = fn), __expectFn(fn = it.set) && (desc.set = fn), __expectFn(fn = it.init) && initializers.unshift(fn);
  }
  return k || __decoratorMetadata(array, target), desc && __defProp(target, name2, desc), p ? k ^ 4 ? extra : desc : target;
};
var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
var __privateIn = (member, obj) => Object(obj) !== obj ? __typeError('Cannot use the "in" operator on this value') : member.has(obj);
var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);

// src/index.ts
import z2 from "@deepseek-ai/schemastery";

// src/runtime.ts
import { Remote, TypertRemoteService } from "@deepseek-ai/dsh-typert-protocol";

// src/picker.ts
import { execFile } from "node:child_process";
function run(command, args, signal) {
  return new Promise((resolve, reject) => {
    const child = execFile(command, args, { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (error === null) {
        resolve({ stdout, stderr });
        return;
      }
      reject(Object.assign(error, { stderr: String(stderr ?? "") }));
    });
    if (signal !== void 0) {
      const onAbort = () => {
        child.kill();
        reject(asError(signal.reason));
      };
      if (signal.aborted) {
        onAbort();
        return;
      }
      signal.addEventListener("abort", onAbort, { once: true });
      child.once("close", () => signal.removeEventListener("abort", onAbort));
    }
  });
}
function asError(reason) {
  return reason instanceof Error ? reason : new Error(String(reason));
}
function isCancelled(error) {
  if (typeof error !== "object" || error === null || !("code" in error)) return false;
  const code = error.code;
  if (code === 1) {
    const stderr = String(error.stderr ?? "");
    if (/(?:User canceled|-128)/i.test(stderr)) return true;
  }
  return code === -128;
}
function outputLines(stdout) {
  return stdout.split("\n").map((line) => line.replace(/[\r\n]+$/, "")).filter((line) => line !== "");
}
function stripFileUri(path) {
  return path.startsWith("file://") ? path.slice("file://".length) : path;
}
async function pickMacFiles(options, signal) {
  const select = options.multiple ? "set fs to choose file with multiple selections allowed" : "set fs to choose file";
  const script = [
    select,
    'set out to ""',
    "repeat with f in fs",
    "set out to out & POSIX path of f & linefeed",
    "end repeat",
    "return out"
  ];
  try {
    const { stdout } = await run("osascript", ["-e", script.join("\n")], signal);
    return outputLines(stdout);
  } catch (error) {
    if (!signal?.aborted && isCancelled(error)) return [];
    throw error;
  }
}
async function pickMacDirectory(signal) {
  try {
    const { stdout } = await run(
      "osascript",
      ["-e", 'set selectedFolder to choose folder with prompt "Select a folder to attach"', "-e", "POSIX path of selectedFolder"],
      signal
    );
    const path = stdout.replace(/[\r\n]+$/, "");
    return path === "" ? null : path;
  } catch (error) {
    if (!signal?.aborted && isCancelled(error)) return null;
    throw error;
  }
}
async function pickLinuxFiles(options, signal) {
  const args = ["--file-selection", "--title=Select files to attach"];
  if (options.multiple) args.push("--multiple");
  try {
    const { stdout } = await run("zenity", args, signal);
    return outputLines(stdout).map(stripFileUri);
  } catch (error) {
    if (!signal?.aborted && isCancelled(error)) return [];
    const wrapped = error;
    if (wrapped.code === "ENOENT") throw new Error("dsh-file-picker: no native file picker found (install zenity)");
    throw error;
  }
}
async function pickLinuxDirectory(signal) {
  try {
    const { stdout } = await run("zenity", ["--file-selection", "--directory", "--title=Select a folder to attach"], signal);
    const path = stdout.replace(/[\r\n]+$/, "");
    return path === "" ? null : stripFileUri(path);
  } catch (error) {
    if (!signal?.aborted && isCancelled(error)) return null;
    const wrapped = error;
    if (wrapped.code !== "ENOENT") throw error;
  }
  try {
    const { stdout } = await run("kdialog", ["--getexistingdirectory", ".", "--title", "Select a folder to attach"], signal);
    const path = stdout.replace(/[\r\n]+$/, "");
    return path === "" ? null : path;
  } catch (error) {
    if (!signal?.aborted && isCancelled(error)) return null;
    throw error;
  }
}
function pickNativeFiles(options, signal) {
  if (process.platform === "darwin") return pickMacFiles(options, signal);
  if (process.platform === "linux") return pickLinuxFiles(options, signal);
  return Promise.reject(new Error(`dsh-file-picker: native file picking is unsupported on ${process.platform}`));
}
function pickNativeDirectory(signal) {
  if (process.platform === "darwin") return pickMacDirectory(signal);
  if (process.platform === "linux") return pickLinuxDirectory(signal);
  return Promise.reject(new Error(`dsh-file-picker: native folder picking is unsupported on ${process.platform}`));
}

// src/runtime.ts
var _pickDirectory_dec, _pickFiles_dec, _a, _init;
var FsPickerRuntime = class extends (_a = TypertRemoteService, _pickFiles_dec = [Remote], _pickDirectory_dec = [Remote], _a) {
  /**
   * Register the service under the `fsPicker` key (the wire namespace).
   * @param ctx - owning cordis context.
   * @param isEnabled - live settings read; false refuses the endpoints.
   */
  constructor(ctx, isEnabled) {
    super(ctx, "fsPicker");
    this.isEnabled = isEnabled;
    __runInitializers(_init, 5, this);
  }
  async pickFiles(options, signal) {
    if (!this.isEnabled()) {
      throw new Error("dsh-file-picker is disabled in Settings");
    }
    return pickNativeFiles(options, signal);
  }
  async pickDirectory(signal) {
    if (!this.isEnabled()) {
      throw new Error("dsh-file-picker is disabled in Settings");
    }
    return pickNativeDirectory(signal);
  }
};
_init = __decoratorStart(_a);
__decorateElement(_init, 1, "pickFiles", _pickFiles_dec, FsPickerRuntime);
__decorateElement(_init, 1, "pickDirectory", _pickDirectory_dec, FsPickerRuntime);
__decoratorMetadata(_init, FsPickerRuntime);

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

// src/typert.ts
var TYPERT_MANIFEST = {
  package: "dsh-file-picker",
  face: "host",
  schemas: [],
  model: {
    services: [
      {
        key: "fsPicker",
        exportName: "FsPickerRuntime",
        description: "Native OS file/folder picking for attaching arbitrary local paths.",
        tags: [],
        members: [
          {
            kind: "method",
            name: "pickFiles",
            signature: "pickFiles(options: PickFilesOptions, signal: AbortSignal): Promise<string[]>"
          },
          {
            kind: "method",
            name: "pickDirectory",
            signature: "pickDirectory(signal: AbortSignal): Promise<string | null>"
          }
        ],
        types: []
      }
    ],
    events: [],
    objects: []
  },
  invocations: FS_PICKER_INVOCATIONS
};

// src/settings.ts
import z from "@deepseek-ai/schemastery";
import { settingsNamespace } from "@deepseek-ai/dsh-settings";
var FS_PICKER_NAMESPACE = settingsNamespace("fs-picker");
var FsPickerSettingsSchema = z.object({
  enabled: z.boolean().default(true)
});
function registerFsPickerSettings(ctx) {
  return ctx.settings.register(FS_PICKER_NAMESPACE, FsPickerSettingsSchema, { applies: "live" });
}

// src/mention.ts
import { createUserMessage } from "@deepseek-ai/dsh-llm";

// src/files.ts
import { opendir, readFile, stat } from "node:fs/promises";
import { isAbsolute, join, relative, sep } from "node:path";
var BINARY_PROBE_BYTES = 8192;
function raceAbort(operation, signal) {
  if (signal === void 0) return operation;
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      operation.catch(() => {
      });
      reject(asError2(signal.reason));
    };
    if (signal.aborted) {
      onAbort();
      return;
    }
    signal.addEventListener("abort", onAbort, { once: true });
    operation.then(
      (value) => {
        signal.removeEventListener("abort", onAbort);
        resolve(value);
      },
      (reason) => {
        signal.removeEventListener("abort", onAbort);
        reject(asError2(reason));
      }
    );
  });
}
function asError2(reason) {
  return reason instanceof Error ? reason : new Error(String(reason));
}
function displayRelative(root, child) {
  return relative(root, child).split(sep).join("/");
}
function closeOrSwallow(handle, signal) {
  const closing = handle.close();
  if (signal?.aborted) {
    closing.catch(() => {
    });
    return Promise.resolve();
  }
  return closing;
}
async function readFileBounded(path, maxBytes, signal) {
  if (!isAbsolute(path)) return { ok: false, reason: `not an absolute path` };
  const info = await raceAbort(stat(path), signal).catch((error) => {
    signal?.throwIfAborted();
    return void 0;
  });
  if (info === void 0) return { ok: false, reason: "does not exist or is unreadable" };
  if (info.isDirectory()) return { ok: false, reason: "is a directory (use the folder picker)" };
  if (info.size > maxBytes) {
    return { ok: false, reason: `${info.size} bytes exceeds the ${maxBytes}-byte limit (host config maxFileBytes)` };
  }
  const buffer = await raceAbort(readFile(path), signal).catch((error) => {
    signal?.throwIfAborted();
    return void 0;
  });
  if (buffer === void 0) return { ok: false, reason: "unreadable" };
  if (buffer.subarray(0, BINARY_PROBE_BYTES).includes(0)) {
    return { ok: false, reason: "binary file (set host config allowBinary to include it)" };
  }
  return { ok: true, content: buffer.toString("utf8"), bytes: buffer.byteLength };
}
async function readTreeBounded(path, maxFiles, maxBytes, ignoreDirs, signal) {
  if (!isAbsolute(path)) return { ok: false, reason: "not an absolute path" };
  const info = await raceAbort(stat(path), signal).catch((error) => {
    signal?.throwIfAborted();
    return void 0;
  });
  if (info === void 0) return { ok: false, reason: "does not exist or is unreadable" };
  if (!info.isDirectory()) return { ok: false, reason: "is not a directory" };
  const ignore = new Set(ignoreDirs);
  const files = [];
  const queue = [path];
  let truncated = false;
  let skipped = 0;
  while (queue.length > 0) {
    signal?.throwIfAborted();
    const dir = queue.shift();
    let handle;
    try {
      handle = await raceAbort(opendir(dir), signal);
    } catch {
      signal?.throwIfAborted();
      skipped += 1;
      continue;
    }
    try {
      for (; ; ) {
        const dirent = await raceAbort(handle.read(), signal);
        if (dirent === null) break;
        if (files.length >= maxFiles) {
          truncated = true;
          break;
        }
        if (dirent.isSymbolicLink()) continue;
        const child = join(dir, dirent.name);
        if (dirent.isDirectory()) {
          if (ignore.has(dirent.name)) continue;
          queue.push(child);
          continue;
        }
        if (!dirent.isFile()) continue;
        signal?.throwIfAborted();
        const read = await readFileBounded(child, maxBytes, signal);
        if (read.ok) {
          files.push({ relative: displayRelative(path, child), content: read.content });
        } else {
          skipped += 1;
        }
      }
    } finally {
      await closeOrSwallow(handle, signal);
    }
    if (truncated) break;
  }
  files.sort((a, b) => a.relative < b.relative ? -1 : 1);
  return { ok: true, files, truncated, skipped };
}

// src/marker-pattern.ts
var MARKER_PATTERN = /\[\[(file|dir):([^\]]+)\]\]/g;

// src/mention.ts
var USER_SOURCE_KIND = "user";
function scanMarkers(text) {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const match of text.matchAll(MARKER_PATTERN)) {
    const kind = match[1];
    const raw = match[2];
    const absolute = raw.endsWith("/") ? raw.slice(0, -1) : raw;
    if (absolute === "" || seen.has(absolute)) continue;
    seen.add(absolute);
    out.push({ kind, absolute, start: match.index, end: match.index + match[0].length });
  }
  return out;
}
function fileForm(path, content) {
  const body = content.endsWith("\n") ? content : `${content}
`;
  return `<file path="${path}">
${body}</file>`;
}
function dirForm(path, files, truncated, skipped) {
  const blocks = files.map((file) => {
    const body = file.content.endsWith("\n") ? file.content : `${file.content}
`;
    return `<file path="${path}/${file.relative}">
${body}</file>`;
  }).join("\n");
  const notes = [];
  if (truncated) notes.push(`directory truncated: more files exist under "${path}"`);
  if (skipped > 0) notes.push(`${skipped} file(s) under "${path}" skipped (oversized / binary / unreadable)`);
  const tail = notes.length > 0 ? `
<!-- ${notes.join("; ")} -->` : "";
  return `<directory path="${path}">
${blocks}${tail}
</directory>`;
}
function skipForm(path, reason) {
  return `<!-- dsh-file-picker: skipped ${path} \u2014 ${reason} -->`;
}
async function expandMarkers(messages, config, signal) {
  const markers = [];
  for (const message of messages) {
    if (message.source.kind !== USER_SOURCE_KIND) continue;
    for (const block of message.content) {
      if (block.type !== "text") continue;
      markers.push(...scanMarkers(block.text));
    }
  }
  const injections = [];
  for (const marker of markers) {
    signal.throwIfAborted();
    if (marker.kind === "dir") {
      const tree = await readTreeBounded(marker.absolute, config.maxDirFiles, config.maxFileBytes, config.ignoreDirs, signal);
      const form2 = tree.ok ? dirForm(marker.absolute, tree.files, tree.truncated, tree.skipped) : skipForm(marker.absolute, tree.reason);
      injections.push(createUserMessage({
        content: [{ type: "text", text: form2 }],
        source: { kind: "fs-picker-attach", path: marker.absolute }
      }));
      continue;
    }
    const read = await readFileBounded(marker.absolute, config.maxFileBytes, signal);
    const form = read.ok ? fileForm(marker.absolute, read.content) : skipForm(marker.absolute, read.reason);
    injections.push(createUserMessage({
      content: [{ type: "text", text: form }],
      source: { kind: "fs-picker-attach", path: marker.absolute }
    }));
  }
  return injections;
}
async function markerPreStep(agent, config, isEnabled, messages, signal, next) {
  void agent;
  const decision = await next();
  if (decision.kind === "reject") return decision;
  if (!isEnabled()) return decision;
  const injections = await expandMarkers(messages, config, signal);
  if (injections.length === 0) return decision;
  return { kind: "enter", messages: [...decision.messages, ...injections] };
}

// src/index.ts
var name = "dsh-file-picker";
var inject = ["typert", "settings", "agents"];
var Config = z2.object({
  maxFileBytes: z2.natural().min(1).default(1024 * 1024),
  maxDirFiles: z2.natural().min(1).default(5e3),
  ignoreDirs: z2.array(z2.string()).default([".git", "node_modules"])
});
function apply(ctx, config) {
  const resolved = Config(config ?? {});
  const settings = registerFsPickerSettings(ctx);
  const isEnabled = () => settings.get().enabled;
  new FsPickerRuntime(ctx, isEnabled);
  ctx.effect(() => {
    const dispose = ctx.typert.register(TYPERT_MANIFEST);
    return () => {
      void dispose();
    };
  }, "dsh-file-picker: typert manifest");
  ctx.on("agent/created", ({ agent }) => {
    agent.ctx.effect(() => {
      const stop = agent.ctx.on("agent/pre-step", async ({ messages, signal }, next) => {
        return markerPreStep(agent, resolved, isEnabled, messages, signal, next);
      });
      return () => {
        stop();
      };
    }, "dsh-file-picker: pre-step marker expansion");
  });
}
export {
  Config,
  apply,
  inject,
  name
};
//# sourceMappingURL=index.js.map
