import crypto from "node:crypto";
import type { Socket } from "socket.io";
import type { ChatMessage, ChatSendPayload } from "@jarvis/shared";
import { SOCKET_EVENTS } from "@jarvis/shared";
import { env } from "../../config/env";
import { sendNonStreaming, sendStreaming, JarvisChatError } from "../../jarvis/jarvisClient";
import { logger } from "../../utils/logger";

export function registerChatEvents(socket: Socket): void {
  socket.on(SOCKET_EVENTS.CHAT_SEND, async (payload: ChatSendPayload) => {
    const { conversationId, message, directorId } = payload;

    if (!message || !conversationId) {
      socket.emit(SOCKET_EVENTS.CHAT_ERROR, { conversationId, error: "mensagem inválida" });
      return;
    }

    try {
      let fullText: string;

      if (env.JARVIS_STREAMING_ENABLED) {
        try {
          fullText = await sendStreaming({ message, sessionId: conversationId, directorId }, (delta) => {
            socket.emit(SOCKET_EVENTS.CHAT_CHUNK, { conversationId, delta });
          });
        } catch (streamErr) {
          logger.warn({ streamErr }, "chatEvents: streaming failed, falling back to non-streaming");
          fullText = await sendNonStreaming({ message, sessionId: conversationId, directorId });
        }
      } else {
        fullText = await sendNonStreaming({ message, sessionId: conversationId, directorId });
      }

      const responseMessage: ChatMessage = {
        id: crypto.randomUUID(),
        conversationId,
        role: "assistant",
        content: fullText,
        createdAt: new Date().toISOString(),
        directorId,
      };

      socket.emit(SOCKET_EVENTS.CHAT_COMPLETE, { conversationId, message: responseMessage });
    } catch (err) {
      logger.error({ err }, "chatEvents: chat:send failed on both streaming and non-streaming paths");
      const errorText = err instanceof JarvisChatError ? err.message : "Não foi possível falar com o JARVIS agora.";
      socket.emit(SOCKET_EVENTS.CHAT_ERROR, { conversationId, error: errorText });
    }
  });
}
