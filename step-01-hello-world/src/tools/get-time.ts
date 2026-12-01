import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// Intl throws a RangeError for names it does not know, which is the check we want.
function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

export function registerGetTime(server: McpServer): void {
  server.registerTool(
    "get_time",
    {
      title: "Get the current time",
      description:
        "Returns the current date and time in one IANA time zone (UTC if none is given). " +
        "Use it when the user asks what time or date it is now, here or in a named city or region.",
      inputSchema: z.object({
        timezone: z
          .string()
          .refine(isValidTimeZone, {
            error: "Not a valid IANA time zone. Use a name like 'Asia/Karachi' or 'America/New_York'.",
          })
          .optional()
          .describe(
            "IANA time zone name, e.g. 'Asia/Karachi', 'Europe/London' or 'America/New_York'. Defaults to 'UTC'.",
          ),
      }),
      outputSchema: z.object({
        timezone: z.string(),
        iso: z.string().describe("The current instant as an ISO 8601 UTC timestamp."),
        local: z.string().describe("The current date and time written for that time zone."),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ timezone }) => {
      const timeZone = timezone ?? "UTC";
      // Read the clock inside the handler, never at module level: a module-level
      // value would be frozen when the Worker started.
      const now = new Date();
      const local = new Intl.DateTimeFormat("en-US", {
        timeZone,
        dateStyle: "full",
        timeStyle: "long",
      }).format(now);
      return {
        content: [{ type: "text", text: `It is ${local} (${timeZone}).` }],
        structuredContent: { timezone: timeZone, iso: now.toISOString(), local },
      };
    },
  );
}
