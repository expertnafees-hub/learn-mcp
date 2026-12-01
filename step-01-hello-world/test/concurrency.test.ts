import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

const CALLS = 20;

// Streamable HTTP lets a server answer with plain JSON or a one-event SSE
// stream, so accept both shapes.
// `any` because this is a throwaway test helper: the body is untyped JSON-RPC
// and the assertions below check every field we rely on.
async function readJsonRpc(response: Response): Promise<any> {
  const body = await response.text();
  if (response.headers.get("content-type")?.includes("text/event-stream")) {
    const data = body
      .split("\n")
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trim())
      .join("");
    return JSON.parse(data);
  }
  return JSON.parse(body);
}

function callGreet(id: number, name: string): Promise<Response> {
  return exports.default.fetch(
    new Request("https://example.com/mcp", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id,
        method: "tools/call",
        params: { name: "greet", arguments: { name } },
      }),
    }),
  );
}

describe("greet under concurrency", () => {
  it(`gives each of ${CALLS} simultaneous tools/call requests its own name`, async () => {
    const names = Array.from({ length: CALLS }, (_, i) => `Person${i}`);

    // Start every request before awaiting any, so they overlap in the Worker.
    const responses = await Promise.all(names.map((name, i) => callGreet(i, name)));
    const bodies = await Promise.all(responses.map(readJsonRpc));

    bodies.forEach((body, i) => {
      expect(body.id, "response is matched to its own request").toBe(i);
      expect(body.error).toBeUndefined();
      const expected = `Hello, ${names[i]}! Welcome to Stockroom.`;
      expect(body.result.structuredContent.greeting).toBe(expected);
      expect(body.result.content[0].text).toBe(expected);
    });

    // Every greeting is distinct, so no response was reused or crossed over.
    const greetings = bodies.map((b) => b.result.structuredContent.greeting);
    expect(new Set(greetings).size).toBe(CALLS);
  });
});
