# 黄炳杰 · 个人简历网站

> 信息工程学院《Web 前端开发》课程期末作业 —— 个人简历网站（纯 HTML5 + CSS3 + 原生 JavaScript，零第三方依赖、零构建、可离线运行）。

- 最新版在线地址：<https://hbj225.github.io/https-hbj225.github.io/>
- 在线简历二维码：`assets/qr-online.png` / `assets/qr-online.svg`（内容即最新版线上地址 `https://hbj225.github.io/https-hbj225.github.io/`）
- 网站代码包：`hbj225.github.io.zip`（2026-12-22 重新打包，含 7 个项目作品与 3 个可在线游玩的互动作品；根目录直接上传，不含 CNAME、截图与临时脚本）
- 运行截图：`screenshots/` 共 18 张（本代码包不含截图）

---

## 一、快速开始

1. 解压压缩包，双击 **`index.html`**，用 Chrome / Edge（90 及以上）打开即可。
2. 无需安装依赖、无需服务器，断网也能正常打开（头像、样式、脚本、图标都是本地文件）。
3. 桌面端按 1440×900 设计，同时适配平板和手机（1080 / 900 / 640 三档断点），手机上点右上角「☰」展开导航。
4. 最新版线上站托管在 GitHub Pages（<https://hbj225.github.io/https-hbj225.github.io/>），电脑和手机都能访问；页面底部「联系我」里也放了指向最新版的二维码。说明：这是仓库 `HBJ225/https-hbj225.github.io` 的 Pages 地址；根域 <https://hbj225.github.io/> 仍是早期版本，如需使用不带后缀的根域，请把 `hbj225.github.io.zip` 解压上传到原根仓库 `HBJ225/hbj225.github.io`，再更新二维码指向根域。

### 目录结构

```
hbj225.github.io/
├── index.html              页面结构（语义化标签 + 内联 SVG 图标精灵）
├── css/style.css           全部样式：主题变量、布局、响应式、打印、互动作品卡片
├── js/main.js              全部交互：主题、雷达图、筛选、弹窗、表单校验…
├── assets/
│   ├── avatar.jpg          本人证件照（640×640，圆环内自适应裁剪）
│   ├── avatar.svg          备用卡通头像
│   ├── favicon.svg         站点图标
│   ├── cover-game.jpg      喵喵叠叠乐项目封面（由游戏首屏截图生成）
│   ├── cover-naruto.jpg    火影忍者 · 像素格斗项目封面（WebGL 最终形态实机画面）
│   ├── cover-calc.jpg      算盘 · 科学计算器项目封面（桌面端实机截图）
│   ├── qr-online.png       在线简历二维码（720×720，纠错等级 H）
│   └── qr-online.svg       二维码矢量版
├── game/                   三个可直接双击打开的互动作品
│   ├── index.html          「喵喵叠叠乐 · 猫咪俄罗斯方块」
│   ├── css/style.css           └ 猫咪游戏样式
│   ├── js/game.js              └ 猫咪游戏逻辑
│   ├── naruto/index.html   「火影忍者 · 像素格斗」（单文件 · 纯原生 JS + Canvas 2D + WebGL 1）
│   └── calculator/index.html「算盘 · 科学计算器」（单文件 · 纯原生 HTML/CSS/JS）
├── docs/                   二维码副本（实验报告附件用）
├── screenshots/            运行截图（本地保留，不上传到 GitHub 仓库）
├── CNAME                   Surge 部署域名记录（上传 GitHub 时不要带这个文件）
├── .surgeignore            Surge 部署时不上传 screenshots/、压缩包和隐藏目录
├── .nojekyll               告诉 GitHub Pages 原样发布静态文件
└── README.md
```

---

## 二、页面内容

| 板块 | 锚点 | 主要内容 |
| --- | --- | --- |
| 首页 | `#home` | 姓名、一句话身份、朴实的自我介绍、证件照头像、三项悬浮小标签和四个数据（7 个项目作品 / 8 项竞赛与活动荣誉 / 2 项专利申请 / 4 项省级及以上奖项） |
| 关于我 | `#about` | 第一人称简介、标签（#JavaScript #Python #摄影 等）、基本信息卡片 |
| 教育背景 | `#education` | 大连海洋大学 信息工程学院 数据科学与大数据技术（2025.09—2029.06）、GPA、排名、CET-4、8 门核心课程 |
| 专业技能 | `#skills` | 前端开发 / 数据与可视化 / 工具与其他三组共 12 项进度条，外加 JS 生成的五维能力雷达图（注：数值为个人自评） |
| 项目作品 | `#projects` | 原 4 个课程与科研项目 + **3 个自制互动作品：喵喵叠叠乐、火影忍者 · 像素格斗、算盘 · 科学计算器**。前 4 个点开是详情弹窗；后 3 个是整行宽卡片，点一下直接在新标签页打开并游玩 / 使用。分类筛选为「全部 / 人工智能 / 交互设计 / 数学建模 / 小游戏 / 小工具」 |
| 经历 | `#experience` | 项目与科研经历时间轴 3 段（灵犀智眸、智瞳渔检、风电叶片声学诊断）+ 校园经历 4 段（学生代表大会代表、班级团支书、学生会宣传部、校大数据协会） |
| 荣誉奖项 | `#awards` | 8 项获奖卡片（省级及以上 4 项、校级 2 项、公益 / 活动 2 项）+ **知识产权申请 2 项**（实用新型、外观设计，均为第二发明人 / 设计人，状态：申请中） |
| 联系我 | `#contact` | 邮箱 / 电话 / 微信 / QQ / 地址，一键复制；留言表单（校验后只保存在当前浏览器，不会真的发出）；底部在线地址卡片（二维码 + 链接 + 复制按钮） |

> **内容说明**：获奖、项目、专利、学生代表等信息按本人提供的证书、代表证和申请登记表整理（2026.12）。联系方式（邮箱 3600553270@qq.com、电话 13124126757、微信 wxid_s81yemnvzkj422、QQ 3600553270）为本人提供。班级团支书、学生会、社团、绩点与实习等未提供证明的内容仍为课程作业用的示例（虚构）。专利为**已提交申请**，尚未授权，页面统一标注「申请中」。

---

## 三、交互功能

| 功能 | 说明 | 技术 |
| --- | --- | --- |
| 浅色 / 深色主题 | 点右上角图标切换，选择记在本机 | `html[data-theme]` + CSS 变量 + `localStorage` |
| 阅读进度条 | 顶部细条随滚动增长 | `scrollTop` / `scrollHeight` + `requestAnimationFrame` |
| 导航栏 | 滚动后加半透明模糊背景；当前板块自动高亮 | `position: fixed` + `backdrop-filter` + `IntersectionObserver` |
| 移动端菜单 | ≤900px 出现「☰」，点击展开，选完 / Esc 自动收起 | 媒体查询 + `aria-expanded` |
| 滚动显现 | 标题、卡片、时间轴进入视口时淡入上移 | `IntersectionObserver` + `[data-reveal].in-view` |
| 数字与技能条 | 首页统计数字缓动增长，技能条按 `data-level` 填充 | rAF 缓出 + CSS `transition: width` |
| 五维能力雷达图 | 五边形网格、轴线和标签由 JS 生成，进入技能区时放大出现 | SVG 命名空间 API + 极坐标计算 |
| 头像轻倾斜 | 鼠标在头像区域移动时轻微 3D 旋转 | `perspective()` + `rotateX / rotateY` |
| 项目筛选 | 六个按钮按 `data-cat` 显示 / 隐藏卡片 | `data-*` + class 切换 |
| 项目详情弹窗 | 前 4 个项目点击（或键盘 Enter / Space）弹出详情：简介、我做的事、成果、技术词；支持遮罩 / × / Esc 关闭、Tab 焦点循环、关闭后焦点归还 | JS 对象 → 模板字符串 + `role="dialog"` + `aria-modal` |
| 项目直达 | 三个互动作品卡片本身就是 `<a href="game/…/index.html" target="_blank" rel="noopener">`，不经过弹窗，点击即可玩 / 用 | 原生超链接 + 相对路径部署 |
| 一键复制 | 邮箱 / 电话 / 微信 / QQ / 在线地址可复制，剪贴板不可用时降级 | `navigator.clipboard.writeText` + `execCommand` 回退 |
| 留言表单 | 姓名、邮箱、留言必填，邮箱正则，失焦与提交校验；错误标红并提示原因，输入即消错；通过后保存本机并重置表单 | 原生表单事件 + 正则 + `localStorage`（保留最近 20 条） |
| 返回顶部 | 滚动超过 560px 出现 | `scrollTo({ behavior: 'smooth' })` |
| 打印 / 导出简历 | 隐藏导航、弹窗、表单、装饰，展开全部内容，紧凑浅色版式，可另存 PDF | `window.print()` + `@media print` + `@page` |
| 无障碍与降级 | 语义标签、`aria-label`、`aria-invalid` 等；系统开启「减少动态效果」时跳过动画直接呈现内容 | `prefers-reduced-motion` + 语义化 HTML + ARIA |

---

## 四、可直达的互动作品（三个，均可独立打开）

三个互动作品都是零依赖、零构建的静态页面，从简历「项目作品」的第 5、6、7 张整行卡片直达，也可以分别单独打开各自目录下的 `index.html`。

### 4.1 喵喵叠叠乐 · 猫咪俄罗斯方块（`game/index.html`）

- **一只会看你鼠标的小猫**：整只猫用 HTML 内联 SVG 绘制（头、耳朵、身体、尾巴、眼镜、铃铛、表情都是可动部件）。`mousemove / touchmove` 记录指针坐标，每帧按指针相对猫脸的位置计算瞳孔偏移、头部旋转角度与身体倾斜角度，用缓动追随；猫会定时眨眼（眼睑缩放），点击时压扁回弹、冒出爱心 / 星星，还会说「喵！好准～」「再接一块！」之类的话。
- **点击哪里，方块就从哪一列落下**：屏幕横向每 46px 为一个列宽（随窗口宽度自适应为 18～26 列），点击 / 触摸时把指针横坐标换算成列索引，再随机取一种方块（I、J、L、O、S、T、Z 及几种小变体）从顶部生成，因此同一次点击只会挂在指针所在的那一列。
- **下落、堆叠、整行消除**：每个方块按自身速度下落，落到底部或已有方块顶部后锁定进底部的静态网格（`board`，每列一个数组，最多 10 层），再检查横向每一行是否被占满；满行先播放白色闪光和粒子，再移除并让上面的方块下落一行，同时统计「已消除行数」和「最佳成绩」（`localStorage` 记忆）。连续消行会显示「2 连消！+2 行」之类的提示。
- **同步反馈**：下落中的方块、锁定后的方块、拖尾光束、地面投影、点击时扩散的波纹、猫头顶的气泡和彩纸粒子全部画在同一个全屏 Canvas 上，按屏幕宽度重新计算列数和最大高度，所以电脑、平板、手机都是同一套逻辑。
- **手机触摸**：`pointerdown / touchstart` 都做了适配（阻止默认滚动），手指点哪里，方块就从哪里掉；右上角「清空重玩」按钮会把计分、方块、粒子全部重置（空白处 / R 键也可以重开，空格再投一块）。
- **技术点**：Canvas 2D + `requestAnimationFrame` 游戏主循环与时间差 `dt`；SVG 猫的部件直接通过 DOM 变换控制；指针坐标 → 列索引的坐标换算；`Array.every` 检测满行；`resize` 时重建列数并调整地面高度；`prefers-reduced-motion` 时静态简化。

### 4.2 火影忍者 · 像素格斗（`game/naruto/index.html`）

单文件约 414 KB，纯原生 HTML + CSS + JavaScript，零依赖、零外部模型/纹理/字体/音频，双击即可打开。默认是鸣人对佐助的双人同屏横版格斗，也支持玩家二用键盘或鼠标控制。

- **操作**：玩家一 `W/A/D` 移动跳跃、`J` 普攻、`K` 螺旋丸、`I` 影分身、`L` 奥义；玩家二方向键移动、小键盘 `1` 普攻、`2` 千鸟、`5` 豪火球、`3` 加具土命 / 二段奥义。`Esc` 暂停。
- **玩法**：角色最大生命值 200；普攻为 5 段连招，每段有独立动作、伤害、击退/浮空和终结技；技能分 A/B，释放一个会让另一个进入强化状态，强化技能下一次释放时消耗强化并获得新特效、更大判定或额外伤害/多段；奥义攒满后先进入 10 秒变身阶段（九尾仙狐 / 须佐能乎），期间可再次按奥义键释放二段最终奥义（尾兽风刃 / 黑炎柱）。强化可与奥义叠加，图标高亮与 HUD 状态有明确区分。
- **渲染**：主渲染为高清 Canvas 2D，内部超采样按设备像素比自适应（2×~4×，兼容模式 1× 降载）。背景/地面支持原生 WebGL1 的 2.5D 视差舞台（远山、月亮、鸟居、灯柱、三层景片），WebGL 不可用时自动恢复纯 2D 舞台并提示，角色、特效、UI、输入与判定在两种模式下完全一致。
- **视觉细节**：角色为高密度程序化像素绘制，包含待机呼吸、跑步前倾、起跳/落地、普攻各段、技能前摇后摇、受击闪白、残影；技能 A/B、强化版、奥义版分别有独立的颜色与粒子层（螺旋丸/影分身/九尾、千鸟/豪火球/黑炎柱/须佐能乎、尾兽风刃等）；命中火花、伤害飘字、全屏/暗角叠加、屏幕震动与顿帧沿用同一套 EffectManager。
- **场景与降级**：扩展后的可活动区域宽 1920，地面、鸟居、灯柱重新布置，摄像机跟随双方中心并有边界限制；静态氛围缓存到离屏 Canvas，动态萤火/尘埃/薄雾分层更新。无头/低性能环境自动启用 `window.__npfHD.lite` 简化氛围密度，保持可玩。
- **来源**：这是「火影忍者 · 像素格斗」项目的最终重制版，独立源码与 QA 记录仍保存在 `.agent-teams/naruto-fighter/`（本站只拷贝最终 `index.html`）；详细说明见该目录的 README。

### 4.3 算盘 · 科学计算器（`game/calculator/index.html`）

单文件约 45 KB，纯原生 HTML5 + CSS3 + JavaScript，零依赖、零构建，断网也能用，桌面和手机都适配。

- **运算能力**：加、减、乘、除、括号、百分号、乘方、任意次方根、平方、倒数、绝对值、阶乘（`x!`）、自然常数 `e`、圆周率 `π`、`10^x`、`e^x`、自然对数 `ln`、常用对数 `log`、`sin / cos / tan` 与反三角 `sin⁻¹ / cos⁻¹ / tan⁻¹`；支持 `DEG / RAD` 角度弧度切换、隐式乘法（如 `2π`、`3(4)`）与上一结果 `Ans`。
- **交互**：全键盘输入（数字、运算符、括号、`Enter` 计算、`Backspace` 删除、`Esc` 清空）、表达式实时预览计算结果、错误提示（如除零）；历史记录卡片可点击复用之前的结果；所有历史与模式保存在 `localStorage`，刷新页面不丢。
- **视觉**：深色玻璃卡片、渐变主按钮、柔和阴影与高亮等宽数字；桌面两栏（计算器 + 历史），手机自动堆叠。
- **来源**：独立源码与运行截图在 `.agent-teams/sci-calc/`（含 `README.md`、`screenshots/`），本站拷贝其最终 `index.html` 并命名为「算盘 · 科学计算器」。

### 小游戏截图

| 文件 | 内容 |
| --- | --- |
| `screenshots/13-projects-light.png` | 桌面项目区（7 张作品卡：4 个科研项目 + 3 个可直达互动作品） |
| `screenshots/12-projects-dark.png` | 深色主题项目区（三个互动作品卡） |
| `screenshots/16-mobile-full-light.png` | 手机整页（含新增的格斗、计算器卡片） |
| `screenshots/17-game-cat-desktop.png` / `18-game-cat-line-clear.png` | 喵喵叠叠乐桌面首屏 / 消行瞬间 |

（运行截图共 18 张，放在源码目录的 `screenshots/` 中；为控制体积，GitHub 上传代码包 `hbj225.github.io.zip` 只含网站运行文件，不包含截图。）

---

## 五、相比第一版做了哪些「去模板化」的调整

1. **文案改回朴实的口语**：删掉所有英文小标题（ABOUT ME / EDUCATION …）和「用代码连接数据与海洋」这类排比口号；项目简介、经历描述、荣誉说明改成第一人称短句，技术词保留但不再堆砌；开头不再逐字轮播多个身份，而是一句静态的「大数据 2025 级本科生 · 平时写前端，也做数据可视化」。
2. **收掉高饱和装饰**：去掉全屏粒子连线 Canvas、跟随鼠标的光晕、头像外旋转圆环和虚线环、平台上的光点、头像浮动卡片动画、文字蓝青渐变；背景只保留静态淡色渐变和两个淡淡的色斑，按钮和数字改为单一主色。滚动显现、数字增长、技能条、雷达图这些与内容相关的交互保留。
3. **统一数据口径**：项目 4 → 7（新增三个自制互动作品：猫咪俄罗斯方块、像素格斗、科学计算器），荣誉 8 项，专利 2 项，省级及以上 4 项；首页统计相应改为 7 个 / 8 项 / 2 项 / 4 项。
4. **卡片更克制**：删去「查看项目详情 →」的英文箭头文案为中文「查看详情」；三个互动作品卡片分别用真实运行截图作为封面，右上角标明「网页小游戏 / 网页格斗小游戏 / 网页小工具」，文案写明「点开直接玩 / 使用」。

---

## 六、HTML / CSS / JavaScript 技术要点（可直接用于实验报告）

### 6.1 HTML5

- 语义化结构：`header / nav / main / section / article / aside / footer / time`，每个板块 `id` 锚点配合 `scroll-padding-top` 避免固定导航遮挡标题。
- 内联 SVG 图标精灵：`<symbol id="i-…">` 预定义线条图标，全站 `<use href="#i-…">` 按需引用，颜色随 `currentColor` 和主题变化。
- 头像 `<img src="assets/avatar.jpg" width="420" height="420" alt="黄炳杰的证件照">`，用 `aspect-ratio` 与 `object-fit: cover` 在圆形框内裁剪；三个互动作品卡片是原生 `<a href="game/…/index.html" target="_blank" rel="noopener">`，不依赖 JS 也能跳转。
- 无障碍：`aria-label / expanded / controls / hidden / modal / live / invalid`、`role="dialog"`、`tabindex` 贯穿全站；所有图片有 `alt`，装饰图形 `aria-hidden`。
- 零外链：没有 CDN、没有外部字体和图片，全部本地文件。

### 6.2 CSS3

- 自定义属性 + 主题：`:root` 定义颜色 / 阴影 / 圆角 / 渐变变量，`html[data-theme="dark"]` 覆盖同名变量，JS 只切换属性并记到 `localStorage`。
- 布局：Flexbox 与 Grid 组合；`width: min(1140px, calc(100% - 48px))` 居中容器；三档断点（1080 / 900 / 640）重排栅格。
- 投影、毛玻璃：`backdrop-filter: blur()` 用于固定导航与弹窗遮罩；卡片统一用两层柔和阴影。
- 过渡与关键帧：`cubic-bezier(.22,1,.36,1)`、`@keyframes` 用于显现、进度条、雷达图弹入、光标闪烁（已隐藏）、卡片筛选等；`@media (prefers-reduced-motion: reduce)` 统一降级。
- 响应式互动作品卡片：桌面整行横排（封面 46% + 文案），≤900px 自动改竖排；封面用 `object-fit: cover` 并分别设置 `object-position`（猫游戏窄屏优先展示底部的猫，格斗封面居中展示奥义爆发，计算器封面居中展示完整界面）。三张卡片共用 `.game-card` 样式，仅新增 `.cov-naruto / .cov-calc / .game-shot--naruto / .game-shot--calc` 少量覆盖。
- 打印样式：`@media print` 重置变量为浅色、展开 `[data-reveal]`、隐藏固定装饰、改用紧凑版式，`@page { margin: 12mm }`。

### 6.3 JavaScript（ES6+，无框架）

- 整站脚本包在 IIFE 中，按「工具 → Toast → 主题 → 导航 → 简介 → 观察器 → 雷达图 → 筛选 → 弹窗 → 表单 → 返回顶部」分节。
- `IntersectionObserver` 驱动滚动显现、数字增长、技能条、雷达图入场、导航高亮，触发后 `unobserve / disconnect`，不支持时直接显示最终状态。
- `requestAnimationFrame` 用于进度条、数字、头像倾斜；页面隐藏时暂停不必要的帧。
- SVG 编程：`createElementNS` 创建 `<defs>`、`<linearGradient>`、`<polygon>`、`<circle>`；极坐标 `x = cx + cos(θ)·r` 生成五边形；按 `cos` 正负决定文字 `text-anchor`。
- 数据驱动：`PROJECTS` 对象保存 4 个科研项目的元信息、简介、我的参与、成果、技术词，`buildModalHtml()` 用模板字符串渲染，卡片只带 `data-project` 键；三个互动作品卡片不带 `data-project`，不进入弹窗逻辑，分别用 `data-cat="play"`（猫游戏、格斗）和 `data-cat="tool"`（计算器）参与筛选。
- 事件委托与细节：弹窗点击 `e.target.closest('[data-close]')` 统一处理遮罩与关闭按钮；打开时 `body.modal-open { overflow: hidden }` 锁滚动，Tab 焦点陷阱，Esc 关闭并把焦点归还。
- 表单：`validateField` 规则表 + `setErr`，输入时仅复检已出错项，提交时把焦点移到第一处错误；通过后读 `FormData`、写 `localStorage`（`hbj-messages`，最多 20 条）并重置。
- 剪贴板：优先 `navigator.clipboard.writeText()`，失败时动态创建 `<textarea>` + `execCommand('copy')` 降级。
- 猫咪小游戏（`game/js/game.js`）同样是 IIFE：Canvas 2D 绘制全部方块 / 粒子 / 猫的气泡；`requestAnimationFrame` 主循环带 `dt` 限幅；指针坐标换算列；底部用 `board[col]` 数组堆叠、`reduce` / `every` 检查满行并消除；`localStorage` 保存最佳成绩；指针事件同时支持鼠标与触摸。格斗与计算器是完全独立的单文件页面，内部各用 IIFE 隔离作用域，不依赖主站任何脚本或样式。

---

## 七、自定义指南

| 想改什么 | 在哪里改 |
| --- | --- |
| 主色 / 配色 | `css/style.css` 顶部 `:root` 的 `--primary`、`--grad` 与深色覆盖块 |
| 姓名、简介、统计 | `index.html` 对应板块；统计数字改 `.stat .num` 的 `data-count` |
| 技能百分比 | 技能条 `<i data-level="92">`；雷达数值在 `js/main.js` 顶部 `RADAR` |
| 项目卡片与弹窗 | 卡片在 `index.html` 的 `#projectsGrid`；详情在 `js/main.js` 的 `PROJECTS` |
| 互动作品 | 猫咪：`game/index.html`、`game/css/style.css`、`game/js/game.js`；格斗：`game/naruto/index.html`；计算器：`game/calculator/index.html` |
| 联系信息 | `index.html` 的 `#contact`；复制按钮的 `data-copy` 同步修改 |
| 二维码 | 重新用 `qrcode` 包把网址生成 `assets/qr-online.png` 与 `assets/qr-online.svg` |

---

## 八、兼容性、性能与隐私

- 目标浏览器 Chrome / Edge ≥ 90、Firefox ≥ 90、Safari ≥ 15；`backdrop-filter` 在旧 Firefox 自动退化。
- 零第三方依赖，站点源码（不含截图与压缩包）约 0.96 MB（其中格斗单页约 414 KB，计算器约 45 KB，猫咪游戏约 69 KB）；除三个互动作品页面外没有持续动画。
- 留言表单只存在当前浏览器，不会上传到服务器；页面没有统计脚本和第三方 Cookie。
- 联系方式、获奖与专利信息为本人提供，照片为本人证件照；请勿把 `game/` 以外的示例实习内容当成真实履历。

---

## 九、运行截图（`screenshots/`）

| 文件 | 内容 |
| --- | --- |
| `01-home-light.png` | 新版桌面首页（浅色，1440×900，统计显示 7 个项目作品） |
| `02-full-light.png` | 桌面整页长截图（浅色，1440×9992） |
| `03-modal-light.png` | 灵犀智眸项目详情弹窗 |
| `04-form-validation.png` | 联系表单空提交的错误提示 |
| `05-form-success.png` | 表单校验通过并提交成功（本机保存） |
| `06-home-dark.png` | 桌面首页（深色） |
| `07-full-dark.png` | 桌面整页长截图（深色） |
| `08-mobile-home-dark.png` | 手机首页（390×844 @2x，深色） |
| `09-mobile-menu.png` | 手机导航抽屉展开 |
| `10-mobile-full-light.png` | 手机整页长截图（浅色，含三个互动作品卡片） |
| `11-contact-online.png` | 联系区与二维码卡片（桌面裁图） |
| `12-projects-dark.png` | 深色主题项目区（7 张卡片含三个互动作品） |
| `13-projects-light.png` | 浅色主题项目区（7 张卡片含三个互动作品） |
| `14-home-light.png` | 新版桌面首页（浅色，与 01 相同的最新状态） |
| `15-home-dark.png` | 新版桌面首页（深色） |
| `16-mobile-full-light.png` | 新版手机整页（浅色，与 10 相同的最新状态） |
| `17-game-cat-desktop.png` | 喵喵叠叠乐桌面首屏 |
| `18-game-cat-line-clear.png` | 喵喵叠叠乐消行瞬间 |

---

## 十、公网部署信息（加分项）

| 项目 | 内容 |
| --- | --- |
| 最新版在线地址 | <https://hbj225.github.io/https-hbj225.github.io/> |
| 托管平台 | GitHub Pages（仓库 `HBJ225/https-hbj225.github.io`，`main` 分支根目录发布；免费 HTTPS） |
| 更新发布 | 把 `hbj225.github.io.zip` 解压后的运行文件上传到该仓库根目录并 Commit，等待 Pages 自动部署；网页、二维码和链接都指向该 GitHub Pages 最新版地址 |
| GitHub 上传压缩包 | `hbj225.github.io.zip`（2026-12-22 重新打包）：解压后根目录里就是 `index.html`、`css/`、`js/`、`assets/`（含三张作品封面）、`game/`（含 `naruto/index.html` 与 `calculator/index.html`）、`docs/`、`.nojekyll`、`README.md`。当前最新版 Pages 来自仓库 `HBJ225/https-hbj225.github.io`；更新该仓库根目录即可同步最新版。若想让根域 `hbj225.github.io` 显示最新版，请上传到原根仓库 `HBJ225/hbj225.github.io` |
| 访问二维码 | `assets/qr-online.png`（720×720，纠错等级 H）、`assets/qr-online.svg`（矢量）、`docs/` 有副本；根目录另有 `个人简历二维码.png` / `.svg` 与 `最新版在线简历二维码.png` 同内容副本 |
| 二维码内容 | `https://hbj225.github.io/https-hbj225.github.io/`（已用 jsQR 原尺寸和缩小后解码核对） |
| 根域 GitHub 地址 | <https://hbj225.github.io/>（原根仓库 `HBJ225/hbj225.github.io`，目前仍是早期版本；上传新包后可切换为根域短地址） |
| 运行截图 | `screenshots/` 共 18 张（01–18，含新版项目区；代码包不含截图，如需网上展示保留本地即可） |
| GitHub 包不含 | `CNAME`、`.surgeignore`、`.surge/`、`screenshots/` 与压缩包（避免 GitHub Pages 域名冲突与控制体积） |

*© 2026 黄炳杰 · 个人简历网站 · 课程作业，部分示例内容为虚构，仅供学习交流。*
