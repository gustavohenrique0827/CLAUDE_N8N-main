import { useCallback, useEffect } from "react";
import type { DirectorId } from "@jarvis/shared";
import { SOCKET_EVENTS } from "@jarvis/shared";
import { getSocket } from "../state/socket";
import { useJarvisStore } from "../state/store";

function getOrCreateConversationId(): string {
  const key = "jarvis_conversation_id";
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(key, id);
  }
  return id;
}

export function useJarvisChat() {
  const conversationId = useJarvisStore((s) => s.activeConversationId) || getOrCreateConversationId();
  const messages = useJarvisStore((s) => s.messages);
  const streamingBuffer = useJarvisStore((s) => s.streamingBuffers[conversationId] ?? "");
  const isAwaitingResponse = useJarvisStore((s) => s.isAwaitingResponse);

  useEffect(() => {
    getSocket(); // ensure connection is established as soon as chat is used
  }, []);

  const sendMessage = useCallback(
    (message: string, directorId?: DirectorId) => {
      const store = useJarvisStore.getState();
      store.addMessage({
        id: crypto.randomUUID(),
        conversationId,
        role: "user",
        content: message,
        createdAt: new Date().toISOString(),
        directorId,
      });
      store.setAwaitingResponse(true);
      store.setSphereMode("thinking");

      getSocket().emit(SOCKET_EVENTS.CHAT_SEND, { conversationId, message, directorId });
    },
    [conversationId]
  );

  return { conversationId, messages, streamingBuffer, isAwaitingResponse, sendMessage };
}
