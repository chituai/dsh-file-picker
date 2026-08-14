# dsh-file-picker

> 在 DeepSeek Harness（dsh）web 里附加**本地任意文件或文件夹**的插件——不再局限于会话工作区。

输入框左侧一个「📎 附加」按钮，弹出 **macOS 系统原生文件选择对话框**，可以浏览整个磁盘；选中的文件（或文件夹）以**高亮 chip** 的形式出现在草稿里——只显示文件名，实际发送给模型的则是完整绝对路径对应的文件内容。

```
输入框:  [📎 附加]  ──点击──▶  系统原生对话框（可浏览整个磁盘）
                              ▼ 选中文件 / 文件夹（可多选）
草稿:    ▸ career_ops_analysis_temp.md ◂   ← 高亮 chip，只显示文件名
发送:    [[file:/Users/me/Documents/career_ops_analysis_temp.md]]
模型:    <file path="/Users/me/Documents/career_ops_analysis_temp.md">…内容…</file>
```

## ✨ 特性

- **🗂 全局文件访问**：通过系统原生对话框浏览整个本地文件系统，不受会话工作区限制（对比 `dsh-at-file` 只能附加工作区内的文件）。
- **📄 文件 + 📂 文件夹**：一个按钮、一个小菜单，文件可多选，文件夹会递归附加其下内容（有界）。
- **🏷 高亮 chip**：选中的路径在草稿中以高亮 chip 展示，**只显示文件名**，宽度随文件名自适应；输入框上方另有附件条（点击打开文件、× 移除）。
- **📤 发送绝对路径**：界面展示文件名，发送给模型的始终是完整绝对路径与文件内容。
- **🛡 安全有界**：只有你通过对话框**主动选择**的路径才会被读取；大小/数量/二进制限制可配置，超限跳过并提示，绝不截断、绝不静默读取。
- **⚙️ 设置开关**：设置页「全局文件附加」开关，默认开启，可一键关闭整个功能。

## 🚀 安装

**前置**：已装好 DSH（`dsh web` 能正常运行）、PATH 上有 pnpm。

**GitHub 安装**（推荐，版本可复现）：

```sh
dsh plugin --profile web add github:chituai/dsh-file-picker#v0.1.0
```

**tarball 形式**：

```sh
dsh plugin --profile web add https://github.com/chituai/dsh-file-picker/archive/refs/tags/v0.1.0.tar.gz
```

装完**重启 `dsh web` 并硬刷新**（Cmd/Ctrl+Shift+R），输入框左侧即出现「附加」按钮。

> **无需构建。** 仓库自带编译好的 Host / Web bundle；插件零运行时依赖，Git 安装不执行构建脚本、无需 `allowBuilds` 配置。

## 📖 使用

1. 点输入框左侧的 **📎 附加** 按钮，弹出小菜单：**选择文件…** / **选择文件夹…**。
2. 选择文件（可多选）或一个文件夹——系统原生对话框可浏览磁盘任意位置。
3. 选中的路径变成草稿里的**高亮 chip**（只显示文件名），输入框上方附件条同步显示，可 × 移除。
4. 发送消息。Host 读取每个被引用文件的内容（文件夹则递归、有界），以 `<file path="绝对路径">` / `<directory path="…">` 注入给模型。

也可以**手动输入标记**：`[[file:/绝对路径]]`、`[[dir:/绝对路径]]`（带空格路径也可，标记以 `]]` 结尾）。

## ⚙️ 配置

Host 侧参数写在 profile 的 `cordis.yml` 插件行：

```yaml
- id: dsh-file-picker
  name: dsh-file-picker
  config:
    maxFileBytes: 1048576     # 单个文件大小上限（默认 1 MiB）；超限跳过并提示
    maxDirFiles: 5000         # 附加文件夹时读取的文件数上限
    ignoreDirs: ['.git', 'node_modules']   # 文件夹递归时跳过的目录
```

设置页 **「全局文件附加」** 开关（`fs-picker` 命名空间）可实时关闭/开启整个功能。

## 🧠 模型体验

| 方面 | 效果 |
| --- | --- |
| Token 成本 | 一个附件加入其完整内容（≤ `maxFileBytes`）；文件夹加入每个子树文件 |
| 工具调用 | 无——内容已在提示词里，模型无需调用工具读文件 |
| 消息格式 | `<file path="/绝对路径">…</file>`；文件夹为 `<directory path="…">…</directory>` |
| 跳过提示 | 超限 / 二进制 / 不可读的路径注入可见的 `<!-- dsh-file-picker: skipped … -->` 注释，不中断消息 |

## 🛡 安全模型

- **仅用户驱动**：Host 只读取你通过系统对话框主动选择（或手动输入）的路径。pre-step 展开只扫描 `source.kind === 'user'` 的消息——模型输出与外部文本无法伪造附件。
- **全程透明**：每个附件在草稿中保持高亮 chip、在附件条中显示完整路径，发送前随时可移除。
- **不改变权限**：Host 进程本就以你的系统用户身份运行、可读你能读的一切；本插件不新增提权、无静默扫描、无模型发起读取。
- **有界**：大小 / 数量 / 二进制限制由服务端强制执行且可配置，越界即跳过并提示。

## 💻 平台支持

| 平台 | 文件 | 文件夹 |
| --- | --- | --- |
| macOS | ✅ `osascript` 原生 Finder 对话框 | ✅ `osascript` |
| Linux | ✅ `zenity` | ✅ `zenity`（kdialog 兜底） |
| Windows | ⚠️ v1 报"不支持"（可手动输入标记） | ⚠️ v1 报"不支持" |

## 🛠 开发

```sh
pnpm install          # 仅 dev 依赖（esbuild）
pnpm run build        # esbuild 构建 host + client bundle 到 lib/
```

插件零运行时依赖（仅 Node 内置模块：对话框用 `node:child_process` 调用 osascript/zenity，读取用 `node:fs/promises`）；`@deepseek-ai/*` peer 由 harness 加载时提供。构建产物 `lib/` 随仓库提交，用户免构建安装。

## 📄 License

MIT
