# 知小兜 · iOS 版（Capacitor）

把根目录的纯前端网页打包成 iPhone / iPad 原生 App。技术栈：**Capacitor 8**，网页资源本地打包进 App（不依赖远程服务器），云同步 / AI 讲题等在线功能仍走原来的云服务。

## 目录结构

```
mobile/
  package.json            # Capacitor 依赖与脚本
  capacitor.config.json   # appId / appName / webDir
  tools/copy-web.js       # 把根目录网页文件复制到 www/
  assets/                 # App 图标与启动图源文件
  ios/                    # Xcode 原生工程（cap add ios 生成，已提交）
  www/                    # 网页副本（构建产物，不提交）
```

`appId` 目前是 `com.sherwin.studyhub`，`appName` 是「知小兜」。上架前如果想换 Bundle ID，改 `capacitor.config.json` 后重新 `npx cap add ios`（或直接改 `ios/App/App.xcodeproj/project.pbxproj` 里的 `PRODUCT_BUNDLE_IDENTIFIER`）。

## 日常开发

```bash
cd mobile
npm install
npm run sync:web     # 网页有改动后同步到 www/
npm run sync         # sync:web + cap sync ios（刷新 ios/App/App/public）
npm run assets       # 改了 assets/ 里的图后重新生成 App 图标 / 启动图
```

## 没有 Mac 怎么打包？

用仓库里的 GitHub Actions（`.github/workflows/ios-build.yml`），macOS runner 代替本地 Xcode。需要：

### 1. Apple Developer 账号（$99/年）

- 在 <https://developer.apple.com> 注册，拿到 **Team ID**（Membership 页可见）
- 在 App Store Connect <https://appstoreconnect.apple.com> 建好 App 记录，Bundle ID 填 `com.sherwin.studyhub`

### 2. 证书与 API Key

| Secret | 内容 |
| --- | --- |
| `IOS_TEAM_ID` | Apple Developer Team ID（10 位） |
| `IOS_DIST_CERT_P12_BASE64` | iOS Distribution 证书 + 私钥导出的 `.p12`，base64 编码：`base64 -i dist.p12` |
| `IOS_DIST_CERT_PASSWORD` | 导出 .p12 时设置的密码 |
| `APP_STORE_CONNECT_KEY_ID` | App Store Connect → 用户和访问 → 集成 → App Store Connect API 生成的 Key ID |
| `APP_STORE_CONNECT_ISSUER_ID` | 同页面的 Issuer ID |
| `APP_STORE_CONNECT_KEY_BASE64` | 下载的 `AuthKey_XXXX.p8`，base64 编码 |

把上面 6 个加进 GitHub 仓库 **Settings → Secrets and variables → Actions**。

> 也可以不开 API Key、只在有 Mac 的机器上用 Xcode 自动签名；CI 这条路用 API Key 是为了全自动。

### 3. 跑构建

GitHub → Actions → **iOS Build** → Run workflow：

- `simulator`：只编译验证，不需要上面的 secrets
- `release`：archive + 导出 `.ipa` 作为 artifact 下载；把 `ExportOptions.plist` 里的 `destination` 改成 `upload` 就能直接传 App Store Connect

## 有 Mac 的本地构建

```bash
cd mobile
npm install
npm run sync
npm run open:ios    # 打开 Xcode
```

在 Xcode 里：TARGETS → App → Signing & Capabilities 选你的 Team → 设备/模拟器 Run，或 Product → Archive 上传。

## 注意事项

- **版本号**：`mobile/package.json` 的 `version` 是 App Store 的营销版本号（CFBundleShortVersionString），构建号（CFBundleVersion）由 CI 用 `github.run_number` 自动递增。发新版记得升 `version`。
- **图标 / 启动图**：源文件在 `mobile/assets/`（`icon-only.png`、`splash.png`），改完跑 `npm run assets` 重新生成。
- **网页更新**：改了根目录 `index.html` 等文件后，发版前跑 `npm run sync`（CI 的 release job 会自动跑）。
- **离线**：所有网页资源都打进 App 包内，断网可用；Service Worker 在 Capacitor WebView 里不保证生效，但不影响使用（资源本来就是本地的）。
- **上架审核**：这是儿童教育类 App，App Store 对 Kids Category 有额外要求（不能有第三方分析/广告 SDK）。项目目前只有云服务 SDK 和 Vercel Insights 外链，提交时建议在 App Store Connect 里如实勾选年龄分级与儿童类别，必要时移除 Vercel Insights。
