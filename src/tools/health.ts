/**
 * Health tool - Health check and PAT validation
 */

import { endpoints } from "../lib/endpoints.js";
import { apiRequestJson } from "../lib/request.js";
import { getApiKey } from "../lib/env.js";
import { hostedTool } from "../hosted/index.js";

export const healthTool = hostedTool("health");

export async function handleHealth(args?: Record<string, unknown>) {
  const token = getApiKey(args);
  if (!token) {
    throw new Error(
      "Missing TESTDINO_PAT environment variable. Please configure it in your .cursor/mcp.json file under the 'env' section."
    );
  }

  try {
    const response = await apiRequestJson<unknown>(endpoints.hello(), {
      headers: { Authorization: `Bearer ${token}` },
    });
    return {
      content: [{ type: "text", text: JSON.stringify(response) }],
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to check health: ${msg}`, { cause: error });
  }
}
