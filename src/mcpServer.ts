import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getClientHistoryAcrossAccounts, searchEmailsAcrossAccounts } from "./gmail/gmailService";

export const server = new McpServer({
  name: "Gmail Multi-Account",
  version: "1.0.0",
});

server.tool(
  "get_client_history",
  "Return a merged, chronological list of email messages between me and a specific client email across all configured Gmail accounts.",
  {
    clientEmail: z.string().describe("The client's email address to search for (exact match)."),
    limit: z.number().min(1).max(500).default(100).describe("Maximum total number of messages to return (across all accounts).")
  },
  async ({ clientEmail, limit }) => {
    const result = await getClientHistoryAcrossAccounts(clientEmail, limit);
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }]
    };
  }
);

server.tool(
  "search_emails",
  "Run a full‑text/criteria search query across all configured Gmail accounts using Gmail's search language.",
  {
    query: z.string().describe("Gmail search query string (e.g. 'from:client@example.com projectX')."),
    limit: z.number().min(1).max(500).default(100).describe("Maximum total number of messages to return.")
  },
  async ({ query, limit }) => {
    const result = await searchEmailsAcrossAccounts(query, limit);
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }]
    };
  }
);
