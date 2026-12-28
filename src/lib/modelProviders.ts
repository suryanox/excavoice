import { fetchModels } from "./models";

export const OPENROUTER_URL = "https://openrouter.ai/api/v1";

export interface ModelProvider {
  list(): Promise<string[]>;
}

export class FixedModelProvider implements ModelProvider {
  constructor(private readonly model: string) {}

  async list(): Promise<string[]> {
    return this.model ? [this.model] : [];
  }
}

export class FreeModelProvider implements ModelProvider {
  private cache: string[] | null = null;

  constructor(
    private readonly baseUrl: string,
    private readonly apiKey: string,
  ) {}

  async list(): Promise<string[]> {
    if (!this.cache) {
      const models = await fetchModels(this.baseUrl, this.apiKey);
      this.cache = models.filter((id) => id.endsWith(":free"));
    }
    return this.cache;
  }
}
