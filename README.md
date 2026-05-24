# 🏝️ OpsPilot — AI 广告巡检助手

拖入 Meta Ads CSV，秒级发现异常广告组。AI 深度分析 + 文案生成。独立站运营的超级按钮。

## 为什么用 OpsPilot

运营每天在 Shopify、Meta Ads、TikTok Ads、GA4 之间切换看数据。OpsPilot 不做新后台——它是一个 Chrome 浏览器插件，覆盖在你现有的工作流之上。

**拖入 CSV → 3 秒出异常 → AI 给诊断和建议**。不自动运营，不做 Dashboard，只做运营工作流里最烦的那一步。

## 功能

- **CSV 广告巡检** — 拖入 Meta Ads CSV，中英文列名自动识别
- **规则引擎** — 6 条规则即时判定（ROAS 亏损、CTR 下滑、CPM 上涨、素材疲劳等）
- **AI 深度分析** — DeepSeek API 驱动的广告投手级别诊断
- **文案生成** — 为异常广告组生成 3 组新 Hook/文案方向
- **智能缓存** — 相同数据 10 分钟内不重复调 API，节省成本
- **数据隐私** — CSV 仅在本地浏览器解析，不上传任何服务器

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 启动开发

```bash
pnpm dev
```

### 3. 加载扩展

1. Chrome → `chrome://extensions/`
2. 开启「开发者模式」
3. 「加载已解压的扩展程序」→ 选择 `build/chrome-mv3-dev`
4. 拼图块 🧩 → OpsPilot → 在侧边栏中打开
5. 输入 [DeepSeek API Key](https://platform.deepseek.com/api_keys)
6. 拖入 Meta Ads CSV → 开始分析

### 4. 生产构建

```bash
pnpm build
# 输出在 build/chrome-mv3-prod
```

## 技术栈

| 层 | 技术 |
|----|------|
| 框架 | Plasmo (Chrome Extension) |
| UI | React 18 + Tailwind CSS |
| CSV | Papa Parse |
| AI | DeepSeek API |
| 存储 | Chrome Storage API |
| 语言 | TypeScript |

## 项目结构

```
ops-pilot/
├── sidepanel.tsx              # Side Panel 入口
├── src/
│   ├── ai/                    # AI Provider + Prompt 模板
│   ├── engine/                # 规则引擎 (6 条规则)
│   ├── parser/                # CSV 解析 + 列名映射 (中/英)
│   ├── lib/                   # 工具 (缓存/存储/格式化)
│   ├── components/
│   │   ├── inspection/        # 巡检 Tab (核心功能)
│   │   ├── layout/            # 壳组件 + 设置页
│   │   └── shared/            # 公共 UI 组件
│   └── types/                 # TypeScript 类型
├── test-data/                 # 测试 CSV 文件
└── STORE_LISTING.md           # Chrome Store 提审文档
```

## 测试

使用 `test-data/` 下的 CSV 文件：

- `sample-ads.csv` — 英文列名（12 行，6 广告组，含异常）
- `sample-ads-cn.csv` — 中文列名（验证双语列名映射）

## License

MIT
