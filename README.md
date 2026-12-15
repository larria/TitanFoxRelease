# Titan Fox 发布仓库

GitHub Pages 从本仓库的 `master` 根目录发布网页版。这里存放网页版构建产物和应用通过网络读取的发布数据。[网页版](https://larria.github.io/TitanFoxRelease/) · [Flutter 源码](https://github.com/larria/Titan-Fox)

当前网页版和应用在线升级目标均为 v1.0.8。已经安装新版的应用仍可通过同一地址获取独立的游戏数据。

| 路径 | 用途 |
| --- | --- |
| `index.html`、`main.dart.js`、`assets/`、`canvaskit/` | 当前 v1.0.8 网页版、图鉴资源及离线缓存 |
| `version.json` | 应用在线升级清单，包含目标版本、更新说明、下载地址与公告 |
| `article.json`、`comment.json` | 速查攻略目录和玩家点评 |
| `game-data/manifest.json`、`game-data/datasets/`、`game-data/assets/` | 可独立于应用发版的游戏数据清单、数据集和附加图片 |
| `app-release.apk` | 应用在线升级清单使用的 Android 安装包，也兼容历史直链 |
| `tqcalc.zip` | 历史技能模拟器归档 |

v2.1.0 的 Android 通用包支持 ARM 与 x86_64，在 [GitHub Release](https://github.com/larria/TitanFoxRelease/releases/tag/2.1.0) 下载。Android 更新沿用原签名。同一发布页也提供 macOS 通用压缩包与供自行重签的 iOS 真机 IPA。

v2.1.0 起，应用保留随包资料，并通过 [游戏数据清单](game-data/manifest.json) 检查更新。更新游戏数据时提交递增修订号的清单和新增的内容文件即可。

## 更新网页版和下载

1. 在源码仓库更新 `pubspec.yaml` 的版本名与构建号，再运行 `flutter build web --release --no-web-resources-cdn --web-content-hash`。
2. 同步 Web 构建产物。发布目录的 `index.html` 使用 `<base href="./">`，兼容 GitHub Pages 子目录与 Vercel 根目录。保留根目录的攻略、点评和历史归档。
3. 将 Flutter 生成的构建版本清单发布为 `web-version.json`，确保网页读取该文件，并更新 `precache_manifest.json` 中改动文件的大小与 SHA-256 前八位。
4. 调整应用在线升级目标时，同步修改 `version.json` 中的版本、说明和下载链接。如果使用根目录的 APK 直链，同时换成对应版本的签名安装包。确认安装包可下载后，再推送发布仓库。
