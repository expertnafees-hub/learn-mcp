import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

export function registerGreet(server: McpServer): void {
  server.registerTool(
    "greet",
    {
      title: "Greet someone",
      // Descriptions are prompts for the model: say what the tool does and when to use it.
      description:
        "Returns a short, friendly greeting for one person by name. " +
        "Use it when the user asks to greet, welcome or say hello to someone.",
      inputSchema: z.object({
        name: z
          .string()
          .trim()
          .min(1)
          .max(80)
          .describe("The first name or full name of the person to greet, e.g. 'Amina'."),
      }),
      outputSchema: z.object({ greeting: z.string() }),
      // Reads nothing and changes nothing, so clients can call it without asking first.
      annotations: { readOnlyHint: true },
    },
    async ({ name }) => {
      const greeting = `Hello, ${name}! Welcome to Stockroom.`;
      return {
        content: [{ type: "text", text: greeting }],
        structuredContent: { greeting },
      };
    },
  );
}
