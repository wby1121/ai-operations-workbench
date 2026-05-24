import type { AIProvider } from "~src/types";
import { DeepSeekProvider } from "./deepseek-provider";

/**
 * Provider registry — add new providers here.
 *
 * Currently only DeepSeek is implemented.
 * Claude and OpenAI are reserved for future.
 */
const providerConstructors: Record<
  string,
  new (apiKey: string) => AIProvider
> = {
  deepseek: DeepSeekProvider,
};

export function createProvider(
  type: string,
  apiKey: string,
): AIProvider {
  const Ctor = providerConstructors[type];
  if (!Ctor) {
    throw new Error(
      `Unknown AI provider: "${type}". Available: ${Object.keys(providerConstructors).join(", ")}`,
    );
  }
  return new Ctor(apiKey);
}

export function getAvailableProviders(): string[] {
  return Object.keys(providerConstructors);
}
