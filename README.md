# 萤火群岛 · Firefly Islands

在浮空岛上塑造地形、建造房屋、布置室内，或切到第一人称，沿着村道探索五个种族的聚落。

## 下载游戏 · Windows 64 位

| 下载 | 大小 | 包含内容 |
| --- | --- | --- |
| **[完整版](https://github.com/lmxy666/Firefly-Islands/releases/latest/download/Firefly-Win64.zip)** | 1.20 GB | 全部地图和建造工具，附带离线中文模型，可与居民对话、润色故事 |
| **[轻量版](https://github.com/lmxy666/Firefly-Islands/releases/latest/download/Firefly-Win64-Lite.zip)** | 47 MB | 同样的地图和建造工具，不含本地模型和推理组件 |

两版任选其一即可。[查看最新发行说明](https://github.com/lmxy666/Firefly-Islands/releases/latest)

1. 下载上方游戏包，右键选择「全部解压」。GitHub 的「Code → Download ZIP」只提供源码。
2. 双击「启动我的小岛.cmd」，或直接运行 `Player/Firefly.exe`。请保留完整的 `Player` 目录。
3. 点击左上角的岛名打开地图，选择想去的岛屿。按 F11 切换全屏。游戏自动保存进度。

运行游戏需要 [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/)，无需安装 Unity 编辑器或 Python。

## 运行网页版

在 Windows 上安装 Python 3 后，双击 `FireflyLocal/启动小岛.cmd`。也可以从仓库根目录运行以下命令。

```powershell
cd FireflyLocal
python serve.py
```

服务启动后会打开 [我的小岛](http://127.0.0.1:8752/firefly/)。请使用支持 WebGL 2 的浏览器，保持服务窗口打开。按 Ctrl+C 停止服务。进度保存在当前浏览器中。

## 构建 Windows 桌面版

保留 `FireflyLocal` 和 `FireflyUnity` 两个同级目录。桌面版通过 Unity 启动 WebView2 宿主，构建脚本会复制 `FireflyLocal/firefly` 中的游戏逻辑、着色器及资源。

1. 准备 Unity 2022.3.45f1c1 和 Windows 构建支持、.NET Framework 及 WebView2 Runtime。
2. 完整桌面版校验需要离线对话组件。将 [llama.cpp b13543 Windows x64 CPU](https://github.com/ggml-org/llama.cpp/releases/tag/b13543) 的运行文件和 [Qwen2.5-1.5B-Instruct Q4_K_M](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF) 放入 `FireflyUnity/LocalChat/`，模型文件命名为 `qwen-chat.gguf`。所需文件、许可文件名和模型校验值见 [VerifyBundle.ps1](FireflyUnity/Tools/VerifyBundle.ps1)。这些大文件未随源码提交。网页版独立运行时，居民的本地模型对话需要另行构建桌面宿主。
3. 设置环境变量 `UNITY_EDITOR` 指向 Unity.exe，在仓库根目录运行 `./FireflyUnity/Tools/Build.ps1`。构建完成后使用 `FireflyUnity/启动我的小岛.cmd`。

## 代码入口

| 目录 | 内容 |
| --- | --- |
| [FireflyLocal/firefly](FireflyLocal/firefly) | 游戏界面、岛屿、建造系统、居民、图形渲染和音画资源 |
| [FireflyLocal/tests](FireflyLocal/tests) | 游戏逻辑和回归测试 |
| [FireflyUnity/Assets](FireflyUnity/Assets) | Unity 场景、C# 脚本与原生渲染实验 |
| [FireflyUnity/Tools](FireflyUnity/Tools) | 桌面宿主、打包脚本和自动化检查 |

更多玩法见[桌面版说明](FireflyUnity/README.md)和[五岛人物志](FireflyUnity/五岛人物志.md)。仓库保留第三方依赖的许可和说明，相关资源按各自授权使用。
