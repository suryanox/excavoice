import { useCallback, useState } from "react";
import { DEFAULT_CONFIG, getConfig, saveConfig, type ExcaVoiceConfig } from "../lib/storage";
import type { Logger } from "../lib/logger";

export interface SaveStatus {
  text: string;
  ok: boolean;
}

export function validate(cfg: ExcaVoiceConfig): string | null {
  if (cfg.mode === "free" && !cfg.openRouterKey) return "OpenRouter API key is required.";
  if (cfg.mode === "custom") {
    if (!cfg.baseUrl) return "API base URL is required.";
    if (!cfg.apiKey) return "API key is required.";
    if (!cfg.model) return "Model is required.";
  }
  return null;
}

export function useConfig(logger: Logger) {
  const [config, setConfig] = useState<ExcaVoiceConfig>(DEFAULT_CONFIG);
  const [saved, setSaved] = useState<ExcaVoiceConfig>(DEFAULT_CONFIG);
  const [status, setStatus] = useState<SaveStatus | null>(null);

  const update = useCallback((changes: Partial<ExcaVoiceConfig>) => {
    setConfig((current) => ({ ...current, ...changes }));
    setStatus(null);
  }, []);

  const load = useCallback(() => {
    void getConfig().then((c) => {
      const next = c ?? DEFAULT_CONFIG;
      setConfig(next);
      setSaved(next);
    });
    setStatus(null);
  }, []);

  const save = useCallback(async () => {
    const cfg: ExcaVoiceConfig = {
      ...config,
      baseUrl: config.baseUrl.trim(),
      apiKey: config.apiKey.trim(),
      model: config.model.trim(),
      openRouterKey: config.openRouterKey.trim(),
    };

    const err = validate(cfg);
    if (err) {
      setStatus({ text: err, ok: false });
      logger.error("Config invalid: " + err);
      return false;
    }

    await saveConfig(cfg);
    setSaved(cfg);
    setStatus({ text: "Saved", ok: true });
    logger.success("Configuration saved.");
    window.setTimeout(() => setStatus(null), 800);
    return true;
  }, [config, logger]);

  return { config, saved, update, status, load, save };
}
