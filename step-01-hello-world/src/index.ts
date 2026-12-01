import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server";

// Created once, when the Worker starts. It holds no request data: for every
// request it calls createServer() to get a fresh McpServer.
const handler = createMcpHandler(createServer, { route: "/mcp" });

// The default export must be an object. Exporting the handler function
// itself would make Wrangler treat it as a WorkerEntrypoint class.
export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext) {
    return handler(request, env, ctx);
  },
};
