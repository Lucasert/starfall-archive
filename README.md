<div align="center">

# 星屑图鉴 · Starfall Archive

**双击网页就能玩的本地抽卡收集游戏**

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)](https://developer.mozilla.org/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)](https://developer.mozilla.org/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)
[![零依赖](https://img.shields.io/badge/零依赖-纯静态-7aa2ff)](#快速开始)
[![角色](https://img.shields.io/badge/角色-42-ffd86b)](#角色与稀有度)

四十余位来自历史与幻想的身影，沉眠于星屑之海。
签到、召唤、点亮图鉴，与星辰久别重逢。

</div>

---

## 立绘预览

<div align="center">
  <img src="assets/thumbs/li-bai.jpg" width="120" alt="李白">
  <img src="assets/thumbs/da-vinci.jpg" width="120" alt="达·芬奇">
  <img src="assets/thumbs/li-qingzhao.jpg" width="120" alt="李清照">
  <img src="assets/thumbs/tesla.jpg" width="120" alt="特斯拉">
  <img src="assets/thumbs/cecilia.jpg" width="120" alt="夜莺·塞西莉亚">
  <img src="assets/thumbs/yin-di.jpg" width="120" alt="阴帝">
</div>

> 全部立绘为 AI 生成，历史人物均为艺术化演绎，与真实形象无关。

## 特性

- **每日签到**：连续打卡领取召唤券与星石，第 7 天额外获得稀有召唤券。
- **单抽 / 十连**：十连必含 SR 及以上；90 抽硬保底 UR，第 70 抽起进入软保底。
- **10 种稀有度**：UR、SSR、SR 与红、橙、黄、绿、青、蓝、紫，每种都有独立的登场特效，越稀有越华丽。
- **八维能力图**：智识、体魄、魅力、意志、巧思、胆识、心性、机运，角色详情页直观看强弱项。
- **角色图鉴**：按稀有度分组，已解锁角色可查看立绘、语录、背景故事与能力雷达图。
- **兑换码与礼包码**：可发放召唤券、星石、星尘，也可直接解锁指定角色卡。
- **本地存档**：进度保存在浏览器 localStorage，支持导出 / 导入 JSON 备份。
- **响应式与减弱动效**：桌面与手机均可游玩，可一键关闭翻牌与光效动画。

## 角色与稀有度

共 **42** 位角色：历史名人 21 位、原创虚构角色 21 位。

| 稀有度 | 名称 | 单抽概率 | 数量 |
| --- | --- | ---: | ---: |
| UR | 传说 | 0.6% | 6 |
| SSR | 史诗 | 3.4% | 6 |
| SR | 稀有 | 12% | 8 |
| R | 红 | 8% | 4 |
| R | 橙 | 10% | 3 |
| R | 黄 | 11% | 3 |
| R | 绿 | 12% | 3 |
| R | 青 | 13% | 3 |
| R | 蓝 | 14% | 3 |
| R | 紫 | 16% | 3 |

新手初始拥有 10 张召唤券；重复角色会转化为星尘，100 星尘可在设置页兑换 1 张召唤券。

## 快速开始

无需安装、无需构建、无任何依赖：

```bash
# 方式一：直接双击打开
index.html

# 方式二：起一个本地静态服务（推荐）
python -m http.server 8123
# 浏览器访问 http://127.0.0.1:8123
```

也可以直接部署到 GitHub Pages 等任意静态托管。

## 兑换码

在「设置 → 兑换码」中输入，每个码仅可使用一次，不区分大小写。

<details>
<summary>点击查看全部兑换码</summary>

| 兑换码 | 奖励 |
| --- | --- |
| `STARDUST` | 召唤券 ×2、星石 ×320、星尘 ×30 |
| `WELCOME2026` | 召唤券 ×1、星石 ×160、星尘 ×20 |
| `TURBO` | 召唤券 ×3、星石 ×480、星尘 ×50 |
| `MOONLIGHT` | 召唤券 ×2、星石 ×200、星尘 ×40 |
| `ARCHIVE40` | 召唤券 ×2、星石 ×320、星尘 ×60 |
| `URGIFT` | 角色卡「阿川」「阴帝」 |

</details>

设置页还提供「测试加券」按钮，每次补充 10 张召唤券，方便连续抽卡测试。

## 项目结构

```text
.
├── index.html            # 页面骨架与脚本加载顺序
├── css/
│   ├── base.css          # 变量、重置、排版
│   ├── layout.css        # 顶栏、导航、抽卡遮罩
│   ├── cards.css         # 卡面、翻牌结构、稀有度主题
│   ├── views.css         # 各页面与角色详情
│   └── animations.css    # 登场特效、稀有度光效、减弱动效
├── js/
│   ├── data/             # 配置、角色卡数据
│   ├── core/             # 存档、状态、抽卡、签到
│   ├── ui/               # 卡面、抽卡、图鉴、签到、Toast
│   └── main.js           # 入口、首页、设置、全局刷新
└── assets/
    ├── portraits/        # 立绘 600×760
    └── thumbs/           # 缩略图 300×380
```

## 技术说明

- 纯原生 HTML / CSS / JavaScript，无框架、无打包，所有脚本按顺序通过 `<script>` 加载，`file://` 直开可用。
- 角色数据内联为 JS，不依赖本地 JSON 请求，避免浏览器跨域限制。
- 存档使用单键 `stardust-archive-save-v1`，导入时自动补齐缺失字段。
- 特效通过 CSS 变量与稀有度主题色驱动，完整支持 `prefers-reduced-motion` 与手动「减弱动效」开关。

---

<div align="center">
  <sub>星屑图鉴 · Starfall Archive — 与星辰久别重逢</sub>
</div>
