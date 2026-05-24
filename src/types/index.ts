// ─── AI Provider ───

export interface AIProvider {
  readonly name: string;
  readonly version: string;

  /** Pure text chat completion */
  chat(params: ChatParams): Promise<ChatResult>;

  /** Health check — verify API key is valid */
  validate(): Promise<boolean>;
}

export interface ChatParams {
  systemPrompt: string;
  userMessage: string;
  temperature?: number; // default 0.7
  maxTokens?: number; // default 4096
}

export interface ChatResult {
  content: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  model: string;
  finishReason: "stop" | "length" | "content_filter";
}

export class AIProviderError extends Error {
  constructor(
    message: string,
    public code: "INVALID_KEY" | "RATE_LIMITED" | "TIMEOUT" | "SERVER_ERROR" | "CONTENT_FILTER",
    public retryable: boolean,
  ) {
    super(message);
    this.name = "AIProviderError";
  }
}

// ─── Ad Data ───

export interface AdMetricsRow {
  campaignName: string;
  adSetName: string;
  adName: string;
  impressions: number;
  clicks: number;
  ctr: number; // percentage (e.g., 2.5 means 2.5%)
  cpm: number; // cost per 1000 impressions
  spend: number;
  conversions: number;
  cpa: number; // cost per acquisition
  roas: number; // return on ad spend
  frequency: number;
  reach: number;
  date: string; // ISO 8601
}

export interface Anomaly {
  adSetName: string;
  metric: keyof AdMetricsRow;
  severity: "low" | "medium" | "high" | "critical";
  change: number; // percentage change
  direction: "up" | "down";
  description: string;
}

export interface AdInspectionResult {
  id: string;
  adSetName: string;
  anomalies: Anomaly[];
  aiAnalysis: string | null;
  timestamp: number;
}

// ─── Storage ───

export interface UserPreferences {
  roasBreakeven: number; // default 1.0
  currency: string; // default "USD"
  language: "zh" | "en"; // default "zh"
  provider: string; // default "deepseek"
}

export interface AnalysisHistoryItem {
  id: string;
  type: "inspection";
  timestamp: number;
  summary: string;
  input: Record<string, unknown>;
  result: Record<string, unknown>;
}

