export interface NormalizedEmail {
  accountId: "A" | "B";
  accountLabel: string;
  messageId: string;
  threadId: string;
  subject: string;
  from: string;
  to: string;
  date: string;       // ISO 8601
  internalDate: number; // ms since epoch, numeric for ordering
  snippet?: string;
}

export interface GmailAccountConfig {
  id: "A" | "B";
  label: string;
  email: string;
  tokenFilePath: string;
}

export interface GetClientHistoryResult {
  clientEmail: string;
  totalCount: number;
  messages: NormalizedEmail[];
  warnings?: string[];
}

export interface SearchEmailsResult {
  query: string;
  totalCount: number;
  messages: NormalizedEmail[];
  warnings?: string[];
}
