---
name: blog-promo-video
description: 将本博客的 MDX 文章端到端制作为 1080p 3D 具象游戏化说明视频、配套大字风微信公众号封面（2.35:1）与发布文案。覆盖脚本拆解、RunningHub MiniMax 2.8 HD 配音、Whisper 逐字字幕对齐、Three.js 纯 3D 具象建模 + 2D 悬浮大字卡片、静帧视觉自检、Metal GPU 渲染与侧链混音。
---

# 博客 3D 具象说明视频制作工作流

本 Skill 固化从 `data/blog/<slug>.mdx` 博文到 **1080p 3D 游戏化说明视频 + 独立大字微信公众号封面 + 发布文案** 的端到端生产流水线。

## 目录约定（Git 边界）

- **Skill 与可复用脚本模板（提交到 Git）**：存放在 `.agents/skills/blog-promo-video/`，包含本 `SKILL.md` 与 `scripts/`。
- **文章衍生产物（不提交到 Git）**：统一输出到 `artifacts/<slug>/promo-video/`（已被 `.gitignore` 与 `.vercelignore` 忽略）：
  - `segments.json`：分镜、口播、字幕与 Whisper 校准后的 `relCues`
  - `index.html`：当前文章专属的 Three.js 3D 具象场景与镜头编排
  - `vendor/three.min.js`：离线 Three.js 运行库
  - `audio/`：分段 48kHz 单声道 WAV 与 `.words.json`
  - `out/`：静帧、`cover-1920x1080.png`、`wechat-cover-1800x766.png` 与最终 `promo-<slug>-3d-1080p.mp4`
  - `publish.md`：视频号 / B 站 / 公众号发布文案

## 端到端执行流程

### 1. 读取博文并规划分镜脚本（`segments.json`）

1. 读取目标博文 `data/blog/<slug>.mdx`，提炼 **5 个章节**、**12–14 个分镜**（总时长控制在 1.5–2.5 分钟），结构遵循：`开场抛问题 → 具体业务场景与误区 → 核心架构/方案 → 工程落地与演进 → 结尾总结与引流`。
2. **口播与字幕强一致规则**：
   - `say`（口播）保持自然工程师口语，避免难以直接念出的生僻下划线代码标识符；
   - `sub`（字幕）必须与 `say` **逐句一一对应**，严禁跳过第一句、漏掉尾句或把多句硬合并导致音画错拍；
   - 单条字幕尽量控制在 24 字以内，确保在 `54px` 字号下绝对水平居中不超宽。
3. **结尾引流规范**：
   - 口播结尾统一引流到公众号「阿森毛不多」（如：“完整文章，欢迎关注公众号，阿森毛不多。”）；
   - 结尾画面（`outro`）展示：总结金句 + **完整文章 · 欢迎关注公众号 阿森毛不多** + 博客完整文章 URL（`https://www.imassen.com/blog/<slug>`）+ 与博文一致的**参考资料列表**。

### 2. 语音合成（`scripts/tts.py`）

复制 `.agents/skills/blog-promo-video/scripts/tts.py` 到 `artifacts/<slug>/promo-video/` 并运行：

- 默认通过本机 `rh` CLI 调用 RunningHub 的 **`minimax/speech-2.8-hd`**（`rhart-audio/text-to-audio/speech-2.8-hd`）：
  - 音色：`male-qn-daxuesheng`（青年大学生，自然轻松）
  - 语速：`1.08`，情绪：`neutral`，开启 `english_normalization=true`
- 每段音频自动经 `ffmpeg` 去尾音静音、80Hz 高通、3kHz 人声清晰度微提、动态压缩，转为 48kHz 单声道 WAV。
- 支持单段重合成（`python3 tts.py s00 s12`），改稿时无需全片重花额度。
- 仅在用户明确指定或 `rh` 不可用时，才回退到 `edge-tts`。

### 3. Whisper 逐字时间戳校准（`scripts/align_subs.py`）

**严禁仅靠字数比例或静音停顿猜测字幕时间点**。合成 WAV 后必须执行：

```bash
uv run --with faster-whisper --with numpy python3 .agents/skills/blog-promo-video/scripts/align_subs.py artifacts/<slug>/promo-video
```

- 脚本会对所有分段 WAV 提取逐字精确开口时间并保存 `audio/<id>.words.json`；
- 对照输出逐段核验每条 `sub` 对应的真实开口秒数，写入 `segments.json` 的 `relCues` 字段（`render.py` 会优先使用 `relCues`，保证人声与字幕毫秒级同步）。

### 4. 构建纯 3D 具象游戏化场景（`index.html`）

下载/复用 `three.min.js` 到 `artifacts/<slug>/promo-video/vendor/three.min.js`，编写 `index.html`：

1. **一镜到底 3D 空间漫游**：将 5–6 个主题 3D 区域排布在同一片深蓝科技网格世界（`#070e1c`）中，镜头在区域之间平滑飞行、推拉与轻微环绕，结尾拉升俯瞰全景。
2. **铁律一：全具象多零件 3D 建模，拒绝单个方块/几何色块替代**
   - 每个核心概念必须用真实物理结构的多零件 3D 模型表达，例如：
     - **Agent**：带耳机耳罩、球形关节、发光双眼屏、天线和机械手的 3D 小机器人；
     - **草稿箱**：三面斜切开口文件托盘 + 错落白纸、牛皮纸文件夹与便利贴；
     - **保险库**：装甲钢体 + 双工业铰链 + 6 辐旋转金属舵轮 + 九宫格密码盘 + 顶部状态灯；
     - **观光电梯**：四柱钢架井道 + 顶部旋转曳引滑轮 + 随轿厢上下实时伸缩的双股钢丝绳 + 双开玻璃门与暖白顶灯轿厢；
     - **自上而下 / 自下而上**：带斜屋顶、天花板隔间、底部地基与两架 3D 横木梯子的剖面房子；
     - **拦截与审核**：黄黑底座红白反光道闸 + 14 根旋转银色滚筒传送带 + 带顶灯与光帘的工业安检龙门；
     - **工具与概念**：服务器机柜、立体柱状折线雕塑、翻开精装大词典、立体分子球杆知识图谱、3D 齿轮/卷轴/感叹号气泡。
   - 如需更高精度的英雄资产，也可用 `rh model run -e hunyuan3d-v3.1/text-to-3d` 生成 `.glb` 并通过 `GLTFLoader` 加载。
3. **铁律二：3D 场景零贴图文字，所有可读文字统一由 2D 悬浮大字卡片承载**
   - 不在 3D 物体上贴小字展板（透视斜角下手机端看不清）；
   - 所有标注统一通过 3D→2D 屏幕坐标投影渲染为高对比圆角悬浮卡片（`.callout`：主字 `38px` 加粗、副字 `27px` 浅蓝白），并限制在屏幕安全区内（`x: 230..1690`, `y: 245..830`），不压顶栏（`#banner` 在 `top: 36px`）与底部大字幕（`#sub` `54px` 居中）。

### 5. 静帧视觉自检与 1080p 完整渲染（`scripts/render.py` + `scripts/music.py`）

1. 先跑静帧预览：`python3 render.py --stills`，用 `read_file` 逐张检查关键场景的 3D 模型具象度、悬浮卡片防重叠、字幕居中与结尾参考资料排版。
2. 确认无误后执行完整渲染：
   ```bash
   python3 render.py --slug <slug>
   ```

   - macOS 自动启用 Apple Metal GPU 硬件加速（`--use-gl=angle --use-angle=metal`）；
   - 自动调用 `music.py` 生成贴合总时长与切镜点的程序化电子 BGM（也可替换为 `rh` Suno / MiniMax Music 生成的纯音乐轨，并用 `ffmpeg -c:v copy` 无损重混）；
   - 混音执行 `-16 LUFS` 响度标准化 + `sidechaincompress` 人声侧链避让，输出 `1920×1080`、30fps、H.264 + AAC 48kHz、`+faststart` 的 MP4；
   - 渲染完成后清理 `video_silent.mp4`、`audio_mix.wav`、`music.wav` 保持 `out/` 整洁。

### 6. 独立大字风微信公众号封面与发布文案

- **严禁直接截取视频画面当公众号封面**；
- 基于 `.agents/skills/blog-promo-video/scripts/wechat_cover_template.html` 替换为当前文章标题（两行超大粗体 `132px` + 琥珀金高亮核心词 + 3 个关键词胶囊），用 Playwright 渲染为 **`1800 × 766`**（标准 `900 × 383` 的 2× Retina 高清版）保存到 `out/wechat-cover-1800x766.png`；
- 编写 `publish.md`（含标题、简介、公众号「阿森毛不多」引流、博客完整 URL、话题标签与成片规格）。
