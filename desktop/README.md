# 知小兜 · 桌面版（Windows / macOS）

把 `index.html` 那个网页套进一个原生窗口，双击即用，断网也能学。

## 为什么需要它

直接双击 `index.html` 是 `file://` 协议，浏览器会拦掉 `fetch`，词库读不出来（会退回上一次缓存）。
桌面版在启动时**起一个只监听 127.0.0.1 的本地 http 服务**再加载它，于是：

- 词库 `words.json` 正常加载
- Service Worker 能注册（离线缓存生效）
- 学习记录照常存在本机 localStorage，关掉再开还在

## 两种模式

| 模式 | 加载什么 | 能用的功能 |
| --- | --- | --- |
| **离线模式**（默认） | `app/` 下的本地副本 | 英语四种玩法、数学错题本、解题挑战、学习仪表盘 —— 断网全都能用 |
| **在线模式** | `https://study-hub-71859.app.workbuddy.host/` | 上面全部 + 云同步 + AI 讲题老师 |

菜单「模式」里随时切换，选择记在 userData 的 `mode.json`：

- Windows：`%APPDATA%\知小兜\mode.json`
- macOS：`~/Library/Application Support/知小兜/mode.json`

> **离线模式下云同步和 AI 讲题老师用不了。** 云服务会校验调用来源域名，`127.0.0.1` 过不了（这是原网页的已知限制，不是桌面版引入的）。要用这两个功能就切到在线模式。

## 关窗口 ≠ 退出

点 ✕ / 红点只是把窗口**缩到托盘**，程序继续在后台跑（本地服务、学习记录都还在）。

- Windows：托盘图标在屏幕右下角通知区域
- macOS：图标在屏幕**顶部菜单栏**；关窗后 Dock 图标也还在，点 Dock 图标或菜单栏图标都能叫回窗口

要彻底结束：

- Windows：右键托盘图标 →「退出」，或菜单「文件 → 退出」（Ctrl+Q）
- macOS：`Cmd+Q`，或点菜单栏图标 →「退出」（退出项在系统应用菜单里）

托盘菜单：打开/隐藏窗口、切换模式、关闭窗口时缩到托盘（可关）、关于、退出。
开关记在 userData 的 `prefs.json`。程序已经在跑时再点一次应用图标，会把窗口叫回来，不会开出第二个。

## 出包

```bash
cd desktop
npm install          # 第一次

npm run sync         # 把 index.html / 词库 / 图标源同步进 app/ 与 build/
npm start            # 看效果（开发用）

npm run dist:win     # Windows：安装版 + 便携版 → desktop/dist
npm run dist:mac     # macOS：universal dmg + zip → desktop/dist
npm run dist:all     # 两个平台都出（需分别在对应系统上运行）
```

`npm run dist` 是 `dist:win` 的别名（保持旧习惯）。

打包产物：

| 平台 | 文件 | 说明 |
| --- | --- | --- |
| Windows | `知小兜 Setup 1.7.0.exe` | 安装版，装到开始菜单 + 桌面快捷方式，可卸载 |
| Windows | `知小兜-便携版-1.7.0.exe` | 单文件，双击直接跑，适合拷到 U 盘 |
| macOS | `知小兜-1.7.0-mac-universal.dmg` | 拖拽安装，Intel + Apple Silicon 通用 |
| macOS | `知小兜-1.7.0-mac-universal.zip` | 解压即用，同上 |

只想要单一架构时：`npm run dist:mac:x64`（Intel）或 `npm run dist:mac:arm64`（Apple Silicon）。

> ⚠️ **macOS 应用只能在 macOS 上构建。** electron-builder 25 会直接拒绝在 Windows / Linux 上打 mac 包（`Build for macOS is supported only on macOS`）—— 代码签名、dmg 都需要 macOS 专有工具。没有 Mac 就走下面的云端构建。

改了网页之后：

```bash
npm run sync         # 重新拷进 app/（也会刷新 build/icon.png）
npm start            # 看效果
npm run dist:win     # 或 dist:mac，重新出包
```

## 在 Mac 上安装（先看这段）

1. 双击 `.dmg`，把「知小兜」拖进「应用程序」（或解压 `.zip` 后拖进去）。
2. 第一次打开很可能被 Gatekeeper 拦下，提示 **「无法打开"知小兜"，因为Apple无法检查其是否包含恶意软件」**：
   - 在「应用程序」里 **右键点「知小兜」→「打开」→「仍要打开」**，只需一次；
   - 或者终端执行：
     ```bash
     xattr -dr com.apple.quarantine "/Applications/知小兜.app"
     ```
3. 原因：当前包是 **ad-hoc 签名、未公证**（没有 Apple Developer ID 证书，签名 + 公证需要付费开发者账号）。本机自己用完全没问题，功能一个不少。要正式对外分发时，给 CI 配上 `CSC_LINK` / `CSC_KEY_PASSWORD` 证书并开启 `notarize` 即可去掉这个提示。

## 云端构建（没有 Mac 也能出包）

仓库里的 `.github/workflows/build-mac.yml` 会在 GitHub 的 `macos-latest` 机器上构建：

- GitHub → Actions → **Build macOS App** →「Run workflow」手动触发（可勾「发布到 GitHub Release」）
- 或推一个 `v*` 开头的 tag 自动触发并发布 Release
- 构建产物（dmg / zip）会挂在 Actions 的 Artifacts 上，勾选发布后会附到 Release

CI 里跑的就是 `npm install && npm run dist:mac`，`build/icon.png` 由 `npm run sync` 从 `icons/icon-512.png` 生成，再由 electron-builder 在 macOS 上自动转成 `icon.icns` —— 所以仓库里不需要提交任何二进制图标。

## 文件说明

```
desktop/
  main.js              主进程：窗口、菜单、单实例、在线/离线切换（Windows/macOS 自适应）
  serve.js             本地静态服务器（端口由系统分配，不抢 8000）
  package.json         打包配置（electron-builder，win + mac）
  build/icon.ico       Windows 图标，由 tools/make-ico.js 生成
  build/icon.png       macOS 图标源，npm run sync 从 icons/icon-512.png 复制
                       （electron-builder 在 macOS 上自动转 icon.icns）
  app/                 网页资源副本，由 tools/copy-web.js 同步，不要手改
  tools/
    copy-web.js        网页 → app/ 的同步脚本（含 macOS 图标源）
    make-ico.js        PNG → ICO（纯 Node，无依赖）
```

## 几个坑

1. **`ELECTRON_RUN_AS_NODE=1` 会让 Electron 退化成纯 Node**（只发生在 WorkBuddy 的 Windows 终端会话里，用户级/系统级都没有）。表现为 `require("electron")` 拿不到 `app`，进程秒退，看起来像「双击没反应」。从资源管理器双击 exe 完全不受影响；要在这个终端里用命令行跑，绕开它即可：

   ```bash
   env -u ELECTRON_RUN_AS_NODE npm start
   ```

   `main.js` 开头也留了一层自愈：真以 Node 模式被拉起时会自己重启一次。
2. **`app/` 是副本不是源码。** 改网页请改根目录的 `index.html`，然后 `npm run sync`，别直接改 `app/` 里的文件，下次同步会被覆盖。
3. **macOS 的「退出」不在「文件」菜单里**，而在屏幕左上角的应用菜单（`Cmd+Q`）——这是系统惯例，`main.js` 已按平台自动调整菜单。
