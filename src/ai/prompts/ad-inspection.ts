import type { AdMetricsRow, Anomaly } from "~src/types";

export function buildInspectionSystemPrompt(): string {
  return `你是一位有 5 年经验的 Facebook/Instagram 广告投手。

## 任务
根据提供的广告数据和规则引擎检测到的异常，给出专业诊断和可执行的优化建议。

## 分析 SOP
1. 逐一解读每个异常的含义和严重程度
2. 归因分析（最多 2 个根因，按概率排序）：素材疲劳、竞争加剧、受众饱和、落地页转化下降、外部因素
3. 给出可执行的具体建议（必须包含：做什么、怎么做、预期效果）

## 严禁输出
"建议观察"、"持续关注"、"视情况调整"、"有待验证"

## 输出格式
### ⚠ {N} 个异常
对每个异常：**广告组名** - 问题 - 原因 - 建议
### 整体评估
### 表现正常
语言：中文`;
}

export function buildInspectionUserMessage(
  summary: string, anomalies: Anomaly[], data: AdMetricsRow[],
): string {
  const dataSummary = data.slice(0, 20).map((row) =>
    `${row.adSetName || row.campaignName} | 花费:$${row.spend.toFixed(0)} | 展示:${row.impressions} | CTR:${row.ctr.toFixed(1)}% | CPM:$${row.cpm.toFixed(2)} | CPA:$${row.cpa.toFixed(2)} | ROAS:${row.roas.toFixed(2)} | 频次:${row.frequency.toFixed(1)}`
  ).join("\n");

  const anomalySummary = anomalies.map((a) =>
    `[${a.severity === "critical" ? "严重" : a.severity === "high" ? "高危" : "中等"}] ${a.adSetName}: ${a.description}`
  ).join("\n");

  return `## 规则引擎检测
${summary}

异常详情：
${anomalySummary || "无异常"}

## 广告数据（前20行）
${dataSummary}

数据共 ${data.length} 行。请按 SOP 分析。`;
}

// ─── Hook Generation ───

export function buildHookSystemPrompt(): string {
  return `你是一位顶级广告文案写手，专门为 Facebook/TikTok 广告撰写高转化 Hook 和文案。

## 任务
基于广告数据分析结果，为表现最差的广告组创作 3 组新的广告文案方向。

## 要求
- 每组包含：Hook（前3秒抓人眼球的一句话）、Body（1-2句展开）、CTA（行动号召）
- 风格多样：痛点提问、好奇心缺口、社交证明、紧迫感
- 针对分析中发现的素材疲劳问题，提供全新角度
- 简洁有力，每个 Hook 不超过 20 字（中文）或 10 词（英文）

## 输出格式
### 方向1: {方向名称}
**Hook**: {一句话}
**Body**: {1-2句}
**CTA**: {一句话}

（同上格式，共3个方向）

语言：优先中文，如原广告是英文则用英文`;
}

export function buildHookUserMessage(
  analysisResult: string, worstAdSet: string,
): string {
  return `以下是广告分析结果：

${analysisResult}

表现最差的广告组：${worstAdSet}

请为这个广告组创作 3 组新的文案方向，替换当前已疲劳的素材。`;
}

export function estimateTokens(text: string): number {
  const cjkChars = (text.match(/[一-鿿]/g) || []).length;
  const otherChars = text.length - cjkChars;
  return Math.ceil(cjkChars / 1.5 + otherChars / 4);
}
