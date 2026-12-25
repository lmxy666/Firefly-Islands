<h1 align="center"><img src="FireflyLocal/firefly/ui/airport.svg" width="42" align="absmiddle" alt=""> 萤火群岛 · Firefly Islands</h1>

<p align="center">在云海里造一座小镇，再走进自己铺的那条街。</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/gallery/cover-night.webp">
  <img src="docs/gallery/cover-day.webp" width="100%" alt="萤火群岛实机全景，浅色为晨光中的月瀑王都，深色为血月下的永夜古堡">
</picture>

<p align="center">
  <b>Windows 64 位</b>　·　
  <a href="https://github.com/lmxy666/Firefly-Islands/releases/latest/download/Firefly-Win64.zip"><b>下载完整版 · 1.20 GB</b></a>　·　
  <a href="https://github.com/lmxy666/Firefly-Islands/releases/latest/download/Firefly-Win64-Lite.zip"><b>下载轻量版 · 47 MB</b></a>
</p>
<p align="center">
  <a href="#start">开始游玩</a>　·　<a href="#atlas">五岛图鉴</a>　·　<a href="FireflyUnity/五岛人物志.md">五岛人物志</a>　·　<a href="#dev">运行与构建</a>　·　<a href="https://github.com/lmxy666/Firefly-Islands/releases/latest">发行说明</a>
</p>

<a id="start"></a>

## 从一座小岛开始

《萤火群岛》是一款自由建造与第一人称探索游戏。你有一座从草地、池塘和小路起步的「我的岛屿」，还有五座可以继续改造的城镇。点击左上角的岛名打开手绘地图，六张地图各自自动保存。

**第一次玩？** 轻量版就能游览全部岛屿、建造和漫游。想跟居民打字聊天，或让本地中文模型润色岛屿故事，选完整版。两版任选其一，下载后**全部解压**，双击 `启动我的小岛.cmd` 或 `Player/Firefly.exe`，保留整个 `Player` 文件夹。

> Windows 需要 [Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/)，无需安装 Unity 编辑器或 Python。请用上方的游戏下载链接，GitHub 的「Code → Download ZIP」只含源码。

### <img src="FireflyLocal/firefly/ui/soilblock.svg" width="26" align="absmiddle" alt=""> 从山顶引一条溪流

用泥土笔刷堆出山坡，在坡顶点下「泉眼」，顺坡拖出水道。把水引到崖边，看看瀑布从哪里落下。还想往外建？在云海里放一座新浮岛，从两岸各选一个落点，把桥架过去。

### <img src="FireflyLocal/firefly/ui/shed.svg" width="26" align="absmiddle" alt=""> 盖一间能走进去的房子

先放一座方楼，点屋顶加盖圆塔。切到「调形」，上下拖动屋顶改变高度，横向拖动改变造型。把小路修到墙边，门口就有了。再搭一段连廊，给窗边摆张椅子，进屋看看窗外的风景。

### <img src="FireflyLocal/firefly/ui/villager.svg" width="26" align="absmiddle" alt=""> 认识街上的邻居

五座城里有 **155 位居民**，各有职业、亲友和作息。完整版中，走近一位空闲的居民，面向对方按 <kbd>T</kbd>。可以先去暮溪镇问面包师麦穗，洪水那夜的第十三条面包留给了谁。你也能在「岛屿故事簿」里改写背景，给居民安排新的身份。

<a id="atlas"></a>

## 五岛图鉴

<p align="center"><a href="#willowbrook">暮溪镇</a>　·　<a href="#throne">烬铁王座</a>　·　<a href="#selene">月瀑王都</a>　·　<a href="#yun">云上仙境</a>　·　<a href="#nocturne">血月古堡</a></p>

每座岛都沿用相同的建造操作，建筑、材料和造景则随种族变化。下方是游戏实拍，点图可看原图。每组右下角是切换到「漫游」后，从街上看到的世界。

<a id="willowbrook"></a>

### 暮溪镇　·　人类

**从喷泉市集到飞艇港**　南门外的小路通向喷泉市集。沿溪向东走，风车后面就是飞艇港。切到第一人称，等飞艇靠港就能登艇，回头看刚走过的小路。

<p align="center">
  <a href="docs/gallery/willowbrook.webp"><img src="docs/gallery/willowbrook.webp" width="99%" alt="北山城堡、溪上石桥与镇东的飞艇港"></a><br>
  <a href="docs/gallery/willowbrook-detail.webp"><img src="docs/gallery/willowbrook-detail.webp" width="49%" alt="风车与林间停靠的红白飞艇"></a>
  <a href="docs/gallery/willowbrook-walk.webp"><img src="docs/gallery/willowbrook-walk.webp" width="49%" alt="黄昏时在喷泉市集遇见居民"></a>
</p>

<a id="throne"></a>

### 烬铁王座　·　矮人

**雪线下的熔河**　火盆沿着长阶一直排到山腹里的王座。试试矮人的「熔岩源」，从山坡引出一道熔河，在两岸点缀晶簇，再架一座熔岩桥。

<p align="center">
  <a href="docs/gallery/throne.webp"><img src="docs/gallery/throne.webp" width="99%" alt="落日余晖中的雪山、赤铜屋顶与炉火"></a><br>
  <a href="docs/gallery/throne-detail.webp"><img src="docs/gallery/throne-detail.webp" width="49%" alt="横跨熔河的桥梁与河岸工坊"></a>
  <a href="docs/gallery/throne-walk.webp"><img src="docs/gallery/throne-walk.webp" width="49%" alt="站在桥头仰望山腹堡门"></a>
</p>

<a id="selene"></a>

### 月瀑王都　·　精灵

**把家安在树上**　从镜月湖的白石长桥望去，双瀑之间的台阶通向白金圣宫。在空地种一棵「远古灵树」，选方楼或圆塔，点树干下半部，给自己搭一座两层树屋。

<p align="center">
  <a href="docs/gallery/selene.webp"><img src="docs/gallery/selene.webp" width="99%" alt="暮色中的镜月湖、双瀑与白金圣宫"></a><br>
  <a href="docs/gallery/selene-detail.webp"><img src="docs/gallery/selene-detail.webp" width="49%" alt="精灵圣树花庭与瀑布旁的树屋"></a>
  <a href="docs/gallery/selene-walk.webp"><img src="docs/gallery/selene-walk.webp" width="49%" alt="从镜月湖长桥望向白金圣宫"></a>
</p>

<a id="yun"></a>

### 云上仙境　·　仙族

**御剑穿过九峰**　从南天门出发，在漫游中按 <kbd>Q</kbd> 御剑，飞过桃花坞和瑶池。到问剑台落地后，沿南面的红栏栈道往下走，能找到一座临瀑的半山亭。

<p align="center">
  <a href="docs/gallery/yun.webp"><img src="docs/gallery/yun.webp" width="99%" alt="石拱下的悬钟、凌霄宫和跨山朱廊"></a><br>
  <a href="docs/gallery/yun-detail.webp"><img src="docs/gallery/yun-detail.webp" width="49%" alt="桃花坞的曲桥与亭台"></a>
  <a href="docs/gallery/yun-walk.webp"><img src="docs/gallery/yun-walk.webp" width="49%" alt="瑶池岸边的荷花与仙鹤"></a>
</p>

<a id="nocturne"></a>

### 血月古堡　·　永夜族

**等一座桥在夜里出现**　先「切至白昼」，等月桥收起，再点「唤起血月」。蔷薇王庭展开赤铜夜翼，居民提灯出门。这时走上亮起的月桥，就能去白天藏起来的星晷礼拜堂。

<p align="center">
  <a href="docs/gallery/nocturne.webp"><img src="docs/gallery/nocturne.webp" width="99%" alt="血月升起，赤铜夜翼在王庭尖塔两侧展开"></a><br>
  <a href="docs/gallery/nocturne-detail.webp"><img src="docs/gallery/nocturne-detail.webp" width="49%" alt="守夜圣堂的玫瑰窗与钟楼"></a>
  <a href="docs/gallery/nocturne-walk.webp"><img src="docs/gallery/nocturne-walk.webp" width="49%" alt="从月桥走向星晷礼拜堂"></a>
</p>

## 暮溪镇的四季

<p align="center">
  <a href="docs/gallery/spring.webp"><img src="docs/gallery/spring.webp" width="24%" alt="春日嫩绿的市集"></a>
  <a href="docs/gallery/summer.webp"><img src="docs/gallery/summer.webp" width="24%" alt="盛夏的树荫与石桥"></a>
  <a href="docs/gallery/autumn.webp"><img src="docs/gallery/autumn.webp" width="24%" alt="深秋的金色树冠"></a>
  <a href="docs/gallery/winter.webp"><img src="docs/gallery/winter.webp" width="24%" alt="冬季积雪的屋顶与冰面"></a>
</p>

同一座桥，同一个机位，从左到右是春、夏、秋、冬。打开右上角的天气时钟，调快时间或指定季节。冬天看雪一点点盖住屋顶、河面结冰，再等春天把雪化开。

想看水面和光线的变化，可以在晴天傍晚走到桥边。打开「设置 → 画面」中的全岛光追和水面光追，看树影沿河岸移动，屋顶的倒影被波纹揉碎。

## 漫游速查

| 想做什么 | 操作 |
| --- | --- |
| 走进城里 | 演示岛左上角选「漫游」，用 <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> 移动，鼠标环顾 |
| 跑跳与返回 | <kbd>Shift</kbd> 奔跑，<kbd>空格</kbd> 跳跃，<kbd>Esc</kbd> 退出漫游 |
| 驾驶飞艇 | 到港口按提示登艇，<kbd>空格</kbd> 上升，<kbd>C</kbd> 下降 |
| 切换光追 | <kbd>Shift</kbd> + <kbd>G</kbd> 切换全岛光追。首次开启需要等待场景加载 |
| 撤销与全屏 | <kbd>Z</kbd> 撤销建造，桌面版按 <kbd>F11</kbd> 切换全屏 |

[查看完整操作、地图导览和存档说明](FireflyUnity/README.md) · [回到五岛图鉴](#atlas)

<a id="dev"></a>

## 运行与构建

<details>
<summary><b>从源码运行网页版</b></summary>

在 Windows 上安装 Python 3 后，双击 `FireflyLocal/启动小岛.cmd`。也可以从仓库根目录运行以下命令。

```powershell
cd FireflyLocal
python serve.py
```

服务启动后会打开 [我的小岛](http://127.0.0.1:8752/firefly/)。请使用支持 WebGL 2 的浏览器，保持服务窗口打开。按 Ctrl+C 停止服务。进度保存在当前浏览器中。

</details>

<details>
<summary><b>构建 Windows 桌面版</b></summary>

保留 `FireflyLocal` 和 `FireflyUnity` 两个同级目录。桌面版通过 Unity 启动 WebView2 宿主，构建脚本会复制 `FireflyLocal/firefly` 中的游戏逻辑、着色器及资源。

1. 准备 Unity 2022.3.45f1c1 和 Windows 构建支持、.NET Framework 及 WebView2 Runtime。
2. 完整桌面版校验需要离线对话组件。将 [llama.cpp b13543 Windows x64 CPU](https://github.com/ggml-org/llama.cpp/releases/tag/b13543) 的运行文件和 [Qwen2.5-1.5B-Instruct Q4_K_M](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF) 放入 `FireflyUnity/LocalChat/`，模型文件命名为 `qwen-chat.gguf`。所需文件、许可文件名和模型校验值见 [VerifyBundle.ps1](FireflyUnity/Tools/VerifyBundle.ps1)。这些大文件未随源码提交。网页版独立运行时，居民的本地模型对话需要另行构建桌面宿主。
3. 设置环境变量 `UNITY_EDITOR` 指向 Unity.exe，在仓库根目录运行 `./FireflyUnity/Tools/Build.ps1`。构建完成后使用 `FireflyUnity/启动我的小岛.cmd`。

</details>

### 代码入口

| 目录 | 内容 |
| --- | --- |
| [FireflyLocal/firefly](FireflyLocal/firefly) | 游戏界面、岛屿、建造系统、居民、图形渲染和音画资源 |
| [FireflyLocal/tests](FireflyLocal/tests) | 游戏逻辑和回归测试 |
| [FireflyUnity/Assets](FireflyUnity/Assets) | Unity 场景、C# 脚本与原生渲染实验 |
| [FireflyUnity/Tools](FireflyUnity/Tools) | 桌面宿主、打包脚本和自动化检查 |

更多玩法见[桌面版说明](FireflyUnity/README.md)和[五岛人物志](FireflyUnity/五岛人物志.md)。仓库保留第三方依赖的许可和说明，相关资源按各自授权使用。
