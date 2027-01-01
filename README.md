# NodeDock

基于 Expo + React Native 构建的原生级第三方 **[NodeSeek](https://www.nodeseek.com/)** 社区客户端。

> **关于本仓库**
>
> - 上游官方仓库：[yaog6700-bit/NodeDock](https://github.com/yaog6700-bit/NodeDock)（以 **iOS 端**为主，已上架 App Store）
> - 本仓库（[polibee/NodeDock](https://github.com/polibee/NodeDock)）是上游的 **Fork**，主要用于 **Android APK 打包与发布**
> - 📦 Android APK 下载：[GitHub Releases](https://github.com/polibee/NodeDock/releases/latest)

- **App Store（iOS 官方版）**：[NodeDock on the App Store](https://apps.apple.com/app/nodedock/id6846087574)
- **Android APK（本 Fork 打包）**：[Releases](https://github.com/polibee/NodeDock/releases)
- **隐私政策与技术支持**：[https://yaog6700-bit.github.io/nodedock/](https://yaog6700-bit.github.io/nodedock/)

## 核心特性

- **原生级 iOS 视觉与流畅交互**：支持 iOS 液态玻璃（Liquid Glass）顶底栏与滑动板块胶囊、原生分类筛选芯片、帖子卡片原生长按浮起预览菜单（`UIContextMenuInteraction`）、图片与视频长按原生保存相册及宽屏双栏分屏阅读。
- **Android 适配**：支持 Apple 极简（HIG）界面风格与浅色主题、列表分页悬浮胶囊（页码跳转 / 回到顶部）、用户签名展示、桌面小组件及 Android 原生会话桥接。
- **全板块信息流与三档社区热榜**：内置 NodeSeek 15 个官方板块、自定义首页标签排序、左右滑动切换板块、`新回复` / `新帖子` 切换、实时榜 / 日榜 / 周榜三档热榜，以及官方开放 RSS（`https://rss.nodeseek.com/`）免登录兜底。
- **深度图文、终端测评与多媒体排版**：精准解析 `#temp-script` 与服务端 HTML，原生适配 NodeQuality / YABS 测评多标签页、离线 `xterm.js` 彩色 ANSI 终端报告、代码块、投票卡片、星辰（Stardust）收付卡片、官方角色身份徽章、原生 `AVPlayer` 视频直连播放与 Base64 一键编解码。
- **长帖秒开与双向阅读定位**：支持平铺 / 引用 / Reddit 树状楼中楼三种评论视图，深层楼层通知与分页链接一步直达目标页并支持向上/向下双向翻页，自动记忆阅读楼层与新回复分界线，内置帖内查找与目录跳转。
- **网页会话桥接与多账号管理**：通过可见 WebView 完成登录与安全验证，基于自研原生 `CookieBridge` 模块双向同步会话凭证，支持多账号快捷切换、标题/关键词屏蔽与关键词后台推送提醒。
- **每日鸡腿签到与扩展服务**：支持每日随机/保底鸡腿签到、NodeImage 官方配套图床上传、NodeSeek 临时邮箱原生管理，以及「今日热帖」「每日签到」「板块主题」三款桌面小组件与系统分享扩展。

## Android APK

最新版本与历史版本请前往 [Releases](https://github.com/polibee/NodeDock/releases) 下载。

- **包名**：`com.dododook.nodedock`
- **架构**：`arm64-v8a`
- **系统要求**：Android 7.0+（minSdk 24）
- **签名**：NodeDock 正式发布证书（RSA 4096，APK Signature Scheme V1+V2+V3），与旧调试签名版本不互通；如曾安装旧版请先卸载

## 本地开发与构建

### 1. 安装依赖与开发调试

```bash
pnpm install

# 类型检查 / Lint / 单元测试
npm run typecheck
npm run lint
npm run test
```

### 2. 本地打包 Android APK

环境要求：Node.js 20+、pnpm、JDK 17/21、Android SDK（compileSdk 37、build-tools 37.0.0、NDK 27.1.12297006）。

**配置正式签名**：在项目根目录创建 `.env.local`（已被 `.gitignore` 忽略），并在 `keystore/` 下放置自己的 keystore 文件（`*.jks` 已被忽略）：

```bash
NODEDOCK_KEYSTORE_FILE=keystore/nodedock-release.jks
NODEDOCK_KEYSTORE_PASSWORD=你的keystore密码
NODEDOCK_KEY_ALIAS=nodedock-release
NODEDOCK_KEY_PASSWORD=你的key密码
```

`plugins/withReleaseSigning.js` 会在 `expo prebuild` 时自动读取以上配置，向生成的 `android/app/build.gradle` 注入 `release` 签名配置。

**生成原生工程并构建**：

```bash
# 生成 Android 原生工程（production 配置：仅 arm64-v8a、legacy packaging）
EXPO_PRODUCTION_BUILD=1 npx expo prebuild --platform android

cd android
EXPO_PRODUCTION_BUILD=1 ./gradlew :app:assembleRelease
```

产物位于 `android/app/build/outputs/apk/release/app-release.apk`。

> AGP 9 在 minSdk 24 下默认不再输出 V1（JAR）签名，如需兼容仅识别 V1 的安装器，可用 `apksigner` 以 `--min-sdk-version 21 --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true` 补签。

### 3. 编译安装到 iOS 真机（上游 iOS 端说明）

在项目根目录创建 `.env.local`（已被 `.gitignore` 忽略）：

```bash
DEVELOPMENT_TEAM=你的AppleTeamID
BUNDLE_ID=com.yourname.nodedock
# 若使用免费个人 Apple ID 签名（不支持 Push Notification Entitlement），设为 1
PERSONAL_TEAM=1
```

连接 iPhone 后执行：

```bash
xcrun devicectl list devices
DEVICE_ID=<你的设备UDID> ./run-ios-device.sh
```

## 开源致谢（Acknowledgments）

NodeDock 基于 MIT 协议开源，在架构演进与功能设计过程中致谢以下开源项目与社区开发者：

- **[lusfern/v2pal](https://github.com/lusfern/v2pal)**（MIT）：上游开源基础架构项目。
- **[tyrad/nodeseek](https://github.com/tyrad/nodeseek)**（MIT）：三档热榜、邮箱服务、测评标签排版、终端报告与双栏交互思路参考。
- **[NodeSeek 热榜](https://greasyfork.org/zh-CN/scripts/560065)**（MIT）：社区实时 / 日榜 / 周榜热度数据支持。
- **[weishiair/nodyssey](https://github.com/weishiair/nodyssey)**：阅读体验与社区功能思路致谢（仅参考交互思路，代码独立实现）。
- **[moliango/doer](https://github.com/moliango/doer)**：客户端实用功能与交互思路致谢（仅参考功能思路，代码独立实现）。
- **[xtermjs/xterm.js](https://github.com/xtermjs/xterm.js)**（MIT）：离线 ANSI 彩色终端渲染支持。
- **[zhdsmy](https://github.com/zhdsmy)** & **[mbakis (Odysseus)](https://github.com/mirazbakis)**：社区解析、图标与原生列表/关于页交互灵感参考。

## 开源许可

本项目采用 [MIT License](./LICENSE) 开源发布。NodeDock 为非官方第三方客户端，与 NodeSeek 官方无隶属关系。
