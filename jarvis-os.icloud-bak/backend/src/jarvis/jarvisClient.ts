import axios from "axios";
import type { DirectorId } from "@jarvis/shared";
import { env } from "../config/env";
import { logger } from "../utils/logger";
import { DIRECTORS } from "../directors/directors.config";

/**
 * Single integration point with the JARVIS CORE n8n chat webhook.
 * The app never talks to any other n8n endpoint for chat — this is the one door in.
 */

interface SendOptions {
  message: string;
  sessionId: string;
  directorId?: DirectorId;
}

function buildChatInput({ message, directorId }: SendOptions): string {
  if (!directorId) return message;
  const director = DIRECTORS.find((d) => d.id === directorId);
  if (!director) return message;
  // Mirrors the "Jarvis, fale com o CTO" command pattern already understood by
  // JARVIS CORE's system prompt — we just phrase it explicitly instead of relying
  // on the user typing it themselves.
  return `Fale diretamente com o ${director.name} (${director.title}): ${message}`;
}

function extractOutputText(responseData: unknown): string {
  if (typeof responseData === "string") return responseData;
  if (responseData && typeof responseData === "object") {
    const obj = responseData as Record<string, unknown>;
    if (typeof obj.output === "string") return obj.output;
    if (typeof obj.text === "string") return obj.text;
    if (Array.isArray(responseData) && responseData[0]) {
      return extractOutputText(responseData[0]);
    }
  }
  return JSON.stringify(responseData);
}

export class JarvisChatError extends Error {}

export async function sendNonStreaming(options: SendOptions): Promise<string> {
  const chatInput = buildChatInput(options);

  try {
    const response = await axios.post(
      env.N8N_CHAT_WEBHOOK_URL,
      {
        action: "sendMessage",
        sessionId: options.sessionId,
        chatInput,
      },
      { timeout: 90_000 }
    );
    return extractOutputText(response.data);
  } catch (err) {
    logger.error({ err }, "jarvisClient: non-streaming call to n8n chat webhook failed");
    throw new JarvisChatError(
      axios.isAxiosError(err) && err.response
        ? `JARVIS CORE respondeu com status ${err.response.status}`
        : "Não foi possível falar com o JARVIS CORE agora."
    );
  }
}

/**
 * Attempts a streaming call. Yields text deltas via onChunk as they arrive.
 * Throws on any failure — the caller (chatEvents.ts) is responsible for
 * falling back to sendNonStreaming so the frontend never sees a broken stream.
 */
export async function sendStreaming(options: SendOptions, onChunk: (delta: string) => void): Promise<string> {
  const chatInput = buildChatInput(options);

  const response = await axios.post(
    env.N8N_CHAT_WEBHOOK_URL,
    {
      action: "sendMessage",
      sessionId: options.sessionId,
      chatInput,
    },
    { timeout: 90_000, responseType: "stream" }
  );

  return new Promise<string>((resolve, reject) => {
    let full = "";
    let sawAnyData = false;

    response.data.on("data", (chunk: Buffer) => {
      sawAnyData = true;
      const text = chunk.toString("utf8");
      full += text;
      onChunk(text);
    });

    response.data.on("end", () => {
      if (!sawAnyData) {
        reject(new JarvisChatError("Streaming não retornou nenhum dado"));
        return;
      }
      resolve(full);
    });

    response.data.on("error", (err: Error) => {
      reject(err);
    });
  });
}
