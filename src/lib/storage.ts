export type Mode = "local" | "free" | "custom";

export interface ExcaVoiceConfig {
  mode: Mode;
  baseUrl: string;
  apiKey: string;
  model: string;
  openRouterKey: string;
  language: string;
  pauseSeconds: number;
}

const KEY = "xcv-config";
export const DEFAULT_CONFIG: ExcaVoiceConfig = {
  mode: "local",
  baseUrl: "",
  apiKey: "",
  model: "",
  openRouterKey: "",
  language: "en",
  pauseSeconds: 5,
};

type Stored = Partial<ExcaVoiceConfig> & { freeModels?: boolean; local?: boolean };

function migrate({ freeModels, local, ...cfg }: Stored): ExcaVoiceConfig {
  const merged = { ...DEFAULT_CONFIG, ...cfg };
  if (cfg.mode || local || !cfg.baseUrl) return merged;
  if (freeModels && cfg.baseUrl.includes("openrouter.ai")) {
    return { ...merged, mode: "free", openRouterKey: merged.apiKey, apiKey: "", baseUrl: "" };
  }
  return { ...merged, mode: "custom" };
}

export function getConfig(): Promise<ExcaVoiceConfig | null> {
  return new Promise((resolve) => {
    chrome.storage.local.get(KEY, (res) => {
      const stored = (res as Record<string, unknown>)[KEY];
      resolve(stored && typeof stored === "object" ? migrate(stored as Stored) : null);
    });
  });
}

export function saveConfig(cfg: ExcaVoiceConfig): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [KEY]: cfg }, () => resolve());
  });
}
