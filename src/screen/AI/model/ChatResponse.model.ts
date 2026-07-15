export interface ChatMessage {
  id: number;
  prompt: string;
  response: string;
  createdAt: string; // ISO Date String
}

export interface ChatHistoryResponse {
  messages: ChatMessage[];
  nextCursor: number;
  hasMore: boolean;
}