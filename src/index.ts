import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { server } from "./mcpServer";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const SSE_PATH = process.env.MCP_SSE_PATH || "/sse";
const MESSAGE_PATH = "/messages";

app.use(cors());

// Store active transport
// Note: In a multi-user production env, you'd map session IDs to transports.
// For this personal connector, we'll keep it simple with a single active transport or simple replacement.
let transport: SSEServerTransport | null = null;

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get(SSE_PATH, async (req, res) => {
  console.log("New SSE connection");
  
  // The first argument is the endpoint where the client should send messages (POST)
  transport = new SSEServerTransport(MESSAGE_PATH, res);
  await server.connect(transport);
  
  req.on("close", () => {
    console.log("SSE connection closed");
  });
});

app.post(MESSAGE_PATH, async (req, res) => {
  if (!transport) {
    res.status(500).send("No active transport connection");
    return;
  }
  await transport.handlePostMessage(req, res);
});

app.listen(PORT, () => {
  console.log(`MCP Server running on port ${PORT}`);
  console.log(`SSE Endpoint: http://localhost:${PORT}${SSE_PATH}`);
});
