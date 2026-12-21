import { hostedCatalogue, type HostedTool } from "./catalogue.js";

const byName = new Map(hostedCatalogue.tools.map((tool) => [tool.name, tool]));

/** The hosted MCP's definition of a tool, as copied by scripts/sync-hosted.ts. */
export function hostedTool(name: string): HostedTool {
  const tool = byName.get(name);
  // Thrown at import time, so a tool renamed or removed on the hosted MCP fails startup and every test.
  if (!tool) {
    throw new Error(
      `unknown hosted tool ${name}: run npm run sync:hosted, then update the package`
    );
  }
  return tool;
}

/** The text the hosted MCP sends every agent when it connects. */
export const HOSTED_INSTRUCTIONS = hostedCatalogue.instructions ?? undefined;
