# Gmail Multi-Account MCP Server

This project implements a Model Context Protocol (MCP) server that connects to two Gmail accounts and exposes tools to fetch and search email history. It is designed to be used as a **Custom Connector** in ChatGPT (or other MCP clients).

## Features

- **Multi-Account Support**: Connects to two separate Gmail accounts (labeled 'Primary' and 'Secondary' by default).
- **Unified History**: Merges email history from both accounts into a single chronological list.
- **Search**: Supports full Gmail search syntax across both accounts.
- **SSE Transport**: Uses Server-Sent Events (SSE) for real-time communication with MCP clients.

## Prerequisites

- Node.js (LTS)
- A Google Cloud Project with the **Gmail API** enabled.
- OAuth 2.0 Credentials (Client ID and Client Secret) configured for a "Desktop App" or "Web App".
  - If "Web App", add the redirect URI you plan to use (e.g., `http://localhost:3000/oauth2callback`).

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   Copy `.env.example` to `.env` and fill in your details:
   ```bash
   cp .env.example .env
   ```
   Edit `.env`:
   - `GOOGLE_CLIENT_ID`: Your OAuth Client ID.
   - `GOOGLE_CLIENT_SECRET`: Your OAuth Client Secret.
   - `GOOGLE_REDIRECT_URI`: The redirect URI (e.g., `http://localhost:3000/oauth2callback`).
   - `GMAIL_ACCOUNT_A_EMAIL`: Email for the first account.
   - `GMAIL_ACCOUNT_B_EMAIL`: Email for the second account.

3. **Authorize Accounts**
   Run the authorization script for each account. This will open a URL to grant permissions and generate a token file.

   For Account A:
   ```bash
   npm run authorize A
   ```
   
   For Account B:
   ```bash
   npm run authorize B
   ```
   
   Paste the code from the browser back into the terminal when prompted. Tokens are saved in `tokens/accountA.json` and `tokens/accountB.json`.

## Running the Server

### Development
```bash
npm run dev
```

### Production
```bash
npm run build
npm run start
```

The server will start on port 3000 (or `PORT` in .env).
SSE Endpoint: `http://localhost:3000/sse`

## Configuring ChatGPT Custom Connector

1. Go to your Custom GPT configuration.
2. Add a new Action/Connector.
3. Select **MCP** (if available) or configure as an SSE endpoint.
4. **URL**: `https://<your-domain>/sse` (Requires HTTPS for production use with ChatGPT).
   - If testing locally, you can use a tunnel like `ngrok` to expose your local port 3000.
5. **Authentication**: None (unless you add an API key layer, currently not implemented in this starter).

### Example Prompts

- "Check my emails for messages from client@example.com across all accounts."
- "Search for emails about 'Project X' in all my inboxes."
- "Summarize the latest communication with bob@company.com."

## Tools

- `get_client_history`: Returns merged email history for a specific client email.
- `search_emails`: Runs a custom Gmail search query across all accounts.
