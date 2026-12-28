import { cleanMermaidResponse, type ChatMessage } from "./llm";
import { formatError, type Logger } from "./logger";

export const LOCAL_MODEL = "gemini-nano";
const SUPPORTED_LANGUAGES = ["en", "es", "fr", "de", "ja"];

interface Session {
  prompt(input: string): Promise<string>;
  destroy(): void;
}

declare const LanguageModel: {
  create(options: Record<string, unknown>): Promise<Session>;
};

function createSession(language: string, extra: Record<string, unknown> = {}): Promise<Session> {
  if (typeof LanguageModel === "undefined") {
    throw new Error("Chrome's Prompt API is not available in this browser.");
  }
  if (!SUPPORTED_LANGUAGES.includes(language)) {
    throw new Error(`Local model does not support language "${language}".`);
  }
  const io = [{ type: "text", languages: [...new Set(["en", language])] }];
  return LanguageModel.create({ expectedInputs: io, expectedOutputs: io, ...extra });
}

export async function prepareLocalModel(language: string, logger: Logger): Promise<void> {
  try {
    logger.info("Preparing local model…");
    let lastPercent = -1;
    const session = await createSession(language, {
      monitor(m: EventTarget) {
        m.addEventListener("downloadprogress", (e) => {
          const percent = Math.floor((e as ProgressEvent).loaded * 10) * 10;
          if (percent !== lastPercent) {
            lastPercent = percent;
            logger.info(`Downloading local model: ${percent}%`);
          }
        });
      },
    });
    session.destroy();
    logger.success("Local model ready.");
  } catch (err) {
    logger.error("Local model unavailable: " + formatError(err));
  }
}

export async function completeLocal(messages: ChatMessage[], language: string): Promise<string> {
  const [system, user] = messages;
  const session = await createSession(language, { initialPrompts: [system] });
  try {
    return cleanMermaidResponse(await session.prompt(user.content));
  } finally {
    session.destroy();
  }
}
