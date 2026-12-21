/**
 * Get a single manual test run by ID or counter-style ID.
 */

import { endpoints } from "../../lib/endpoints.js";
import { apiRequestJson } from "../../lib/request.js";
import { getApiKey } from "../../lib/env.js";
import { hostedTool } from "../../hosted/index.js";

interface GetManualRunArgs {
  projectId: string;
  runId: string;
}

export const getManualRunTool = hostedTool("get_manual_run");

export async function handleGetManualRun(args?: GetManualRunArgs) {
  const token = getApiKey(args);
  if (!token) {
    throw new Error(
      "Missing TESTDINO_PAT environment variable. Configure it in your .cursor/mcp.json under 'env'."
    );
  }
  if (!args?.projectId) throw new Error("projectId is required");
  if (!args?.runId) throw new Error("runId is required");

  try {
    const url = endpoints.getManualRun({
      projectId: args.projectId,
      runId: args.runId,
    });
    const response = await apiRequestJson<unknown>(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return {
      content: [{ type: "text", text: JSON.stringify(response, null, 2) }],
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to get manual run: ${msg}`, { cause: error });
  }
}
