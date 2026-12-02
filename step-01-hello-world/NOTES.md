# Step 01 notes

**Live MCP URL:** `https://learn-mcp-step-01.nafees-dev.workers.dev/mcp`

A minimal remote MCP server on Cloudflare Workers. It serves Streamable HTTP at `/mcp` and has two read-only tools:

- `greet`: takes a `name` and returns a greeting.
- `get_time`: takes an optional IANA `timezone` (default UTC) and returns the current time.

## How it is put together

- `src/index.ts`: the Worker entry point. `createMcpHandler` is created once at module level and routes `/mcp`.
- `src/server.ts`: `createServer()` builds a new `McpServer` for every request, so no request data is kept between calls.
- `src/tools/`: one file per tool.
- `test/concurrency.test.ts`: sends 20 simultaneous `greet` calls and checks that each answer has its own name.

## Run it locally

```bash
npm install
npm run dev
```

The server is at `http://localhost:8787/mcp`. To try it, open the MCP Inspector in a second terminal:

```bash
npx @modelcontextprotocol/inspector
```

Choose the **Streamable HTTP** transport, enter `http://localhost:8787/mcp`, connect, then list the tools and call `greet` and `get_time`.

## Test it

```bash
npm test
```

This runs Vitest inside the Workers runtime, using the same `wrangler.jsonc` as `npm run dev`. The tests use @cloudflare/vitest-plugin, because the older @cloudflare/vitest-pool-workers package was renamed and deprecated.

```bash
npm run typecheck
```

This runs `wrangler types` (which writes `worker-configuration.d.ts`, a generated file that is not committed) and then `tsc`. TypeScript only checks types here; Wrangler does the bundling.

## Deploy it

```bash
npx wrangler login   # once, opens a browser to log in to your Cloudflare account
npm run deploy
```

Wrangler prints the public URL of the Worker `learn-mcp-step-01`. Add `/mcp` to the end to get the URL you give to clients (it is at the top of this file).

Then add it as a custom connector in claude.ai or Claude Desktop, and as a custom MCP server in ChatGPT. Ask the model to greet someone, and save screenshots as `claude.png` and `chatgpt.png` in this folder.

## Secrets

There are none in this step, so there is no `.dev.vars` file. Later steps add one, with a committed `.dev.vars.example`.
