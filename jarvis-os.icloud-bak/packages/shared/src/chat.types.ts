export type DirectorId =
  | "ceo"
  | "cto"
  | "cfo"
  | "cco"
  | "coo"
  | "cmo"
  | "cpo"
  | "cio"
  | "chro"
  | "general_counsel";

export interface DirectorMeta {
  id: DirectorId;
  name: string;
  title: string;
}

export type ChatRole = "user" | "assistant" | "system";

export interface ChatMessage {
  id: string;
  conversationId: string;
  role: ChatRole;
  content: string;
  createdAt: string;
  directorId?: DirectorId;
  pending?: boolean;
  error?: string;
}

export interface ChatSendPayload {
  conversationId: string;
  message: string;
  directorId?: DirectorId;
}

export interface ChatChunkEvent {
  conversationId: string;
  delta: string;
}

export interface ChatCompleteEvent {
  conversationId: string;
  message: ChatMessage;
}

export interface ChatErrorEvent {
  conversationId: string;
  error: string;
}
