import type { AIProvider, ChatParams, ChatResult } from "~src/types";
import { AIProviderError } from "~src/types";

export class DeepSeekProvider implements AIProvider {
  readonly name = "deepseek";
  readonly version = "v4";
  private readonly endpoint = "https://api.deepseek.com/v1/chat/completions";
  private readonly model = "deepseek-chat";

  constructor(private apiKey: string) {}

  async chat(params: ChatParams): Promise<ChatResult> {
    const { systemPrompt, userMessage, temperature = 0.7, maxTokens = 4096 } = params;

    // Use JSON.stringify on each string to ensure all chars are properly escaped,
    // then strip outer quotes so the outer JSON.stringify wraps them cleanly.
    const esc = (s: string) => JSON.stringify(s).slice(1, -1);

    const body = JSON.stringify({
      model: this.model,
      messages: [
        { role: "system", content: esc(systemPrompt) },
        { role: "user", content: esc(userMessage) },
      ],
      temperature,
      max_tokens: maxTokens,
    });

    // Debug: show content around error position
    console.log("[OpsPilot] Body near col 1400:", body.slice(1390, 1420));
    console.log("[OpsPilot] Body length:", body.length);

    let response: Response;
    try {
      response = await fetch(this.endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json; charset=utf-8",
        },
        body,
        signal: AbortSignal.timeout(60_000),
      });
    } catch (err) {
      throw new AIProviderError(
        err instanceof Error ? err.message : "Network error",
        "TIMEOUT", true,
      );
    }

    if (!response.ok) {
      const errorBody = await response.text().catch(() => "");
      throw new AIProviderError(
        `DeepSeek API ${response.status}: ${errorBody.slice(0, 400)}`,
        this.mapHttpError(response.status),
        response.status === 429 || response.status >= 500,
      );
    }

    const json = await response.json();
    return {
      content: json.choices[0].message.content,
      usage: {
        promptTokens: json.usage.prompt_tokens,
        completionTokens: json.usage.completion_tokens,
        totalTokens: json.usage.total_tokens,
      },
      model: json.model,
      finishReason: json.choices[0].finish_reason ?? "stop",
    };
  }

  async validate(): Promise<boolean> {
    try {
      await this.chat({
        systemPrompt: "Reply with exactly: ok",
        userMessage: "ping",
        maxTokens: 5,
      });
      return true;
    } catch { return false; }
  }

  private mapHttpError(status: number): AIProviderError["code"] {
    switch (status) {
      case 401: case 403: return "INVALID_KEY";
      case 429: return "RATE_LIMITED";
      default: return status >= 500 ? "SERVER_ERROR" : "SERVER_ERROR";
    }
  }
}
