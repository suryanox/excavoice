import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildMessages, complete } from "../lib/llm";
import { startTranscription } from "../lib/speech";
import { sendToExcalidraw } from "../lib/excalidraw";
import { FixedModelProvider, FreeModelProvider, OPENROUTER_URL } from "../lib/modelProviders";
import { completeLocal, LOCAL_MODEL, prepareLocalModel } from "../lib/localModel";
import { DiagramService } from "../services/DiagramService";
import { useConfig, validate } from "./useConfig";
import { useLogger } from "./useLogger";

export function useExcaVoice() {
  const logger = useLogger();
  const { config, saved, update, status, load, save } = useConfig(logger);
  const [live, setLive] = useState("");
  const [listening, setListening] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => load(), [load]);

  const service = useMemo(() => {
    if (saved.mode === "local") {
      return new DiagramService(
        new FixedModelProvider(LOCAL_MODEL),
        (_model, messages) => completeLocal(messages, saved.language),
        logger,
      );
    }
    const free = saved.mode === "free";
    const baseUrl = free ? OPENROUTER_URL : saved.baseUrl;
    const apiKey = free ? saved.openRouterKey : saved.apiKey;
    return new DiagramService(
      free ? new FreeModelProvider(baseUrl, apiKey) : new FixedModelProvider(saved.model),
      (model, messages) => complete({ baseUrl, apiKey, model }, messages),
      logger,
    );
  }, [saved, logger]);

  const handleTranscript = useCallback(
    async (text: string, onSuccess?: () => void) => {
      const err = validate(saved);
      if (err) {
        logger.error(`${err} Open the config (gear) and save your settings.`);
        return;
      }

      try {
        const mermaid = await service.generate(buildMessages(text));
        await sendToExcalidraw(mermaid);
        onSuccess?.();
      } catch (e) {
        logger.error("Failed to generate or insert diagram: " + String(e));
      }
    },
    [logger, service, saved],
  );

  const startListening = useCallback(
    (onOpenLogs: () => void, onSuccess?: () => void) => {
      onOpenLogs();
      setLive("");
      stopRef.current = startTranscription(
        {
          onStart: () => logger.info("Microphone permission granted. Listening…"),
          onPartial: (t) => setLive(t),
          onFinal: (t) => {
            setListening(false);
            logger.info("Transcript: " + t);
            void handleTranscript(t, onSuccess);
          },
          onError: (e) => {
            setListening(false);
            logger.error("Speech error: " + e);
          },
        },
        saved.language,
        saved.pauseSeconds,
      );
      setListening(true);
      logger.info("Waiting for microphone permission…");
    },
    [logger, handleTranscript, saved.language, saved.pauseSeconds],
  );

  const onMic = useCallback(
    (onOpenLogs: () => void, onSuccess?: () => void) => {
      if (listening) {
        stopRef.current?.();
        stopRef.current = null;
        setListening(false);
        return;
      }
      startListening(onOpenLogs, onSuccess);
    },
    [listening, startListening],
  );

  const onSave = useCallback(() => {
    if (config.mode === "local") void prepareLocalModel(config.language, logger);
    return save();
  }, [config, logger, save]);

  return {
    config,
    update,
    status,
    mode: saved.mode,
    logs: logger.logs,
    live,
    listening,
    showConfig: load,
    onSave,
    onMic,
  };
}
