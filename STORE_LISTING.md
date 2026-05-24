# Chrome Web Store 提审清单

## 商店信息

| 字段 | 内容 |
|------|------|
| 名称 | OpsPilot — AI 广告巡检助手 |
| 简介 (132字符) | 拖入 Meta Ads CSV，即时发现广告异常。AI 深度分析 + 文案生成。独立站运营的超级按钮。 |
| 分类 | 生产力工具 |
| 语言 | 中文 + English |

## 详细描述

```
OpsPilot 是一个轻量级 AI 广告巡检工具。没有复杂的 Dashboard，没有多余的功能。

拖入 Meta Ads 导出的 CSV 文件，秒级发现异常广告组：
· ROAS 下降 → 立即告警
· CTR 下滑 → 素材疲劳检测
· CPM 上涨 → 竞争加剧提醒
· 频次过高 → 受众疲劳预警

点击 AI 深度分析，获取投手级别的诊断报告 + 可执行的新文案方向。

不做自动运营。不做后台。只做运营工作流里的一个超级按钮。
```

## 权限说明

| 权限 | 用途 |
|------|------|
| sidePanel | 在浏览器右侧显示分析界面 |
| storage | 本地保存 API Key（不上传任何服务器） |
| activeTab | 用户点击图标时打开界面 |
| scripting | 无。不注入任何页面。 |

**不请求 host_permissions。不读取任何网页内容。不监听 DOM。**

## 隐私政策

```
OpsPilot 隐私政策

数据收集：OpsPilot 不收集、不存储、不上传任何用户数据。

API Key：DeepSeek API Key 仅存储在用户本地浏览器的 Chrome Storage 中，不会上传到任何服务器。

广告数据：用户导入的 CSV 文件仅在本地浏览器解析，数据不会离开用户的设备。AI 分析请求直接从浏览器发送到 DeepSeek API，不经由任何中间服务器。

数据删除：卸载扩展即可清除所有本地数据。

联系方式：[你的邮箱]
```

## 截图要求（5张）

| # | 内容 |
|---|------|
| 1 | Side Panel 主界面 - CSV 拖入区 + 规则引擎异常卡片 |
| 2 | AI 深度分析结果 |
| 3 | 文案生成（Hook 方向） |
| 4 | 设置页 |
| 5 | 1280x800 或 640x400 |

## 提审前检查

- [ ] manifest.json 权限最小化（无 host_permissions、无 `<all_urls>`）
- [ ] 描述无敏感词：automation、scraping、bot、auto-operate
- [ ] 隐私政策链接有效
- [ ] 128x128 icon 清晰
- [ ] 无 Content Script 注入
- [ ] 无自动触发行为（所有操作由用户主动发起）
- [ ] 功能可在 Chrome 114+ 正常运行
- [ ] Side Panel 可通过拼图块菜单打开

## 拒审常见原因 & 规避

| 风险 | 规避 |
|------|------|
| 广告类扩展 | 定位为"数据分析工具"而非"广告优化工具" |
| AI 自动化 | 强调"用户主动触发"，无自动执行 |
| 权限过大 | 已最小化，不含 host_permissions |
| 描述误导 | 不使用 automation/scraping/auto-operate |
